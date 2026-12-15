<?php

namespace Tests\Feature;

use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Client\Factory as HttpFactory;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class KhqrPaymentTest extends TestCase
{
    use RefreshDatabase;

    private int $customerId;
    private int $variantId;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.bakong.account_id'    => 'shop_owner@aclb',
            'services.bakong.merchant_name' => 'ERGO LAB',
            'services.bakong.city'          => 'Phnom Penh',
            'services.bakong.currency'      => 'USD',
            'services.bakong.token'         => 'test-token',
        ]);

        $this->customerId = DB::table('customers')->insertGetId([
            'first_name' => 'Sok', 'last_name' => 'Dara', 'email' => 'sok@example.com', 'password_hash' => 'x',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $productId = DB::table('products')->insertGetId([
            'name' => 'Titan Pro', 'slug' => 'titan-pro', 'sku' => 'TP-1', 'base_price' => 100,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->variantId = DB::table('product_variants')->insertGetId([
            'product_id' => $productId, 'color_name' => 'Black', 'sku' => 'TP-1-BLACK', 'stock_quantity' => 10,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->productId = $productId;
    }
    private int $productId;

    // makes a cart with 2 chairs and places the order through the REAL /api/checkout
    private function placeKhqrOrder(string $method = 'khqr'): array
    {
        $cartId = DB::table('carts')->insertGetId(['session_id' => 's1', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('cart_items')->insert([
            'cart_id' => $cartId, 'product_id' => $this->productId, 'variant_id' => $this->variantId, 'quantity' => 2,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $res = $this->postJson('/api/checkout', [
            'customer_id' => $this->customerId, 'cart_id' => $cartId, 'payment_method' => $method,
            'address' => ['full_name' => 'Sok Dara', 'phone' => '012345678', 'address_line1' => 'Street 1', 'city' => 'Phnom Penh', 'postal_code' => '12000'],
        ])->assertCreated();
        return $res->json('data');
    }

    private function stock(): int { return (int) DB::table('product_variants')->where('id', $this->variantId)->value('stock_quantity'); }
    private function bankSays(array $json): void
    {
        Http::swap(new HttpFactory()); // start clean: a second Http::fake() would keep the FIRST answer
        Http::fake(['api-bakong.nbc.gov.kh/*' => Http::response($json)]);
    }
    private function crc16(string $t): string
    {
        $crc = 0xFFFF;
        foreach (str_split($t) as $ch) { $crc ^= ord($ch) << 8; for ($j = 0; $j < 8; $j++) { $crc = ($crc & 0x8000) ? (($crc << 1) ^ 0x1021) : ($crc << 1); $crc &= 0xFFFF; } }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    public function test_checkout_returns_id_and_total_and_reserves_stock(): void
    {
        $order = $this->placeKhqrOrder();
        $this->assertNotEmpty($order['id']);
        $this->assertEquals('200.00', $order['total_amount']);
        $this->assertSame(8, $this->stock());
    }

    public function test_qr_contains_the_order_amount_and_a_valid_checksum(): void
    {
        $order = $this->placeKhqrOrder();
        $res = $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->assertOk();
        $qr = $res->json('data.qr');

        $this->assertStringContainsString('shop_owner@aclb', $qr);
        $this->assertStringContainsString('5406200.00', $qr);          // tag 54 = amount 200.00
        $this->assertStringContainsString($order['order_number'], $qr); // bill number
        $this->assertSame($this->crc16(substr($qr, 0, -4)), substr($qr, -4));
        $this->assertEquals(200.0, $res->json('data.amount'));
        $this->assertGreaterThan(500, $res->json('data.expires_in'));
        $this->assertDatabaseHas('payments', ['order_id' => $order['id'], 'qr_md5' => md5($qr)]);
    }

    public function test_the_same_qr_is_reused_until_it_expires_then_a_new_one_is_made(): void
    {
        $order = $this->placeKhqrOrder();
        $a = $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->json('data.qr');
        $b = $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->json('data.qr');
        $this->assertSame($a, $b);

        $this->travel(11)->minutes();
        $c = $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->json('data.qr');
        $this->assertNotSame($a, $c);
    }

    public function test_another_customer_cannot_use_my_order(): void
    {
        $order = $this->placeKhqrOrder();
        $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => 999])->assertForbidden();
        $this->getJson("/api/orders/{$order['id']}/payment-status?customer_id=999")->assertForbidden();
        $this->postJson("/api/orders/{$order['id']}/cancel-unpaid", ['customer_id' => 999])->assertForbidden();
    }

    public function test_only_khqr_orders_get_a_khqr(): void
    {
        $order = $this->placeKhqrOrder('cash_on_delivery');
        $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->assertStatus(422);
    }

    public function test_order_becomes_paid_only_when_the_bank_confirms_the_right_amount(): void
    {
        $order = $this->placeKhqrOrder();
        $url = "/api/orders/{$order['id']}/payment-status?customer_id={$this->customerId}";
        $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId]);

        // 1) bank: not found yet
        $this->bankSays(['responseCode' => 1, 'responseMessage' => 'Transaction not found']);
        $this->getJson($url)->assertOk()->assertJsonPath('data.payment_status', 'unpaid');

        // 2) bank: found, but WRONG amount → still unpaid
        Cache::forget("khqr-check-{$order['id']}");
        $this->bankSays(['responseCode' => 0, 'data' => ['hash' => 'abc', 'amount' => 1, 'currency' => 'USD']]);
        $this->getJson($url)->assertJsonPath('data.payment_status', 'unpaid');

        // 3) bank: found with the right amount → paid
        Cache::forget("khqr-check-{$order['id']}");
        $this->bankSays(['responseCode' => 0, 'data' => ['hash' => 'HASH123', 'amount' => 200, 'currency' => 'USD']]);
        $this->getJson($url)->assertJsonPath('data.payment_status', 'paid')->assertJsonPath('data.status', 'paid');

        $this->assertDatabaseHas('orders', ['id' => $order['id'], 'payment_status' => 'paid', 'status' => 'paid']);
        $this->assertDatabaseHas('payments', ['order_id' => $order['id'], 'status' => 'completed', 'transaction_id' => 'HASH123']);
        $this->assertNotNull(DB::table('payments')->where('order_id', $order['id'])->value('paid_at'));
    }

    public function test_a_bank_error_never_marks_the_order_paid(): void
    {
        $order = $this->placeKhqrOrder();
        $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId]);
        Http::fake(['api-bakong.nbc.gov.kh/*' => Http::response('server error', 500)]);
        $this->getJson("/api/orders/{$order['id']}/payment-status?customer_id={$this->customerId}")
            ->assertOk()->assertJsonPath('data.payment_status', 'unpaid');
    }

    public function test_edit_order_cancels_it_and_puts_the_stock_back(): void
    {
        $order = $this->placeKhqrOrder();
        $this->assertSame(8, $this->stock());

        $this->postJson("/api/orders/{$order['id']}/cancel-unpaid", ['customer_id' => $this->customerId])->assertOk();

        $this->assertSame(10, $this->stock());
        $this->assertDatabaseHas('orders', ['id' => $order['id'], 'status' => 'cancelled']);
        // doing it twice must not add stock twice
        $this->postJson("/api/orders/{$order['id']}/cancel-unpaid", ['customer_id' => $this->customerId])->assertOk();
        $this->assertSame(10, $this->stock());
    }

    public function test_a_paid_order_cannot_be_cancelled(): void
    {
        $order = $this->placeKhqrOrder();
        Order::where('id', $order['id'])->update(['payment_status' => 'paid', 'status' => 'paid']);
        $this->postJson("/api/orders/{$order['id']}/cancel-unpaid", ['customer_id' => $this->customerId])->assertStatus(422);
        $this->assertSame(8, $this->stock());
    }

    public function test_a_cancelled_order_cannot_get_a_new_qr(): void
    {
        $order = $this->placeKhqrOrder();
        $this->postJson("/api/orders/{$order['id']}/cancel-unpaid", ['customer_id' => $this->customerId]);
        $this->postJson("/api/orders/{$order['id']}/khqr", ['customer_id' => $this->customerId])->assertStatus(422);
    }

    public function test_the_scheduled_command_cancels_old_unpaid_khqr_orders_and_restores_stock(): void
    {
        $old   = $this->placeKhqrOrder();
        $this->travel(45)->minutes();
        $fresh = $this->placeKhqrOrder();   // placed "now" (45 minutes later) → must stay

        $this->artisan('orders:cancel-unpaid-khqr')->assertSuccessful();

        $this->assertDatabaseHas('orders', ['id' => $old['id'], 'status' => 'cancelled']);
        $this->assertDatabaseHas('orders', ['id' => $fresh['id'], 'status' => 'pending']);
        $this->assertSame(8, $this->stock()); // 10 - 2 (old) - 2 (fresh) + 2 (old put back) = 8
    }

    public function test_the_demo_pay_route_is_blocked_for_khqr_in_production(): void
    {
        $order = $this->placeKhqrOrder();
        $this->app['env'] = 'production';
        $this->postJson("/api/orders/{$order['id']}/pay")->assertForbidden();
        $this->assertDatabaseHas('orders', ['id' => $order['id'], 'payment_status' => 'unpaid']);
    }
}
