<?php

namespace App\Http\Controllers;

use App\Models\Addresses;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    // Change these to your shop's rules
    private const SHIPPING_COST = 0.00;
    private const TAX_RATE = 0.00; // e.g. 0.10 for 10%

    // POST /api/checkout  -> turns a cart into an order + address + payment, in one transaction
    public function store(Request $request)
    {
        $data = $request->validate([
            'customer_id'           => 'required|integer|exists:customers,id',
            'cart_id'               => 'required|integer|exists:carts,id',
            'payment_method'        => 'required|string|in:cash_on_delivery,khqr,aba_payway,visa',
            'notes'                 => 'nullable|string',
            'address'               => 'required|array',
            'address.full_name'     => 'required|string|max:255',
            'address.phone'         => 'required|string|max:30',
            'address.address_line1' => 'required|string|max:255',
            'address.address_line2' => 'nullable|string|max:255',
            'address.city'          => 'required|string|max:100',
            'address.state'         => 'nullable|string|max:100',
            'address.postal_code'   => 'required|string|max:20',
            'address.country'       => 'nullable|string|max:100',
        ]);

        if (isset($data['address']) && array_key_exists('postal_code', $data['address'])) {
            $trimmed = trim((string) $data['address']['postal_code']);
            $data['address']['postal_code'] = $trimmed === '' ? null : $trimmed;
        }

        $order = DB::transaction(function () use ($data) {
            $cart = Cart::with(['items.product', 'items.variant'])->findOrFail($data['cart_id']);

            // Build lines with server-side prices and check stock (lock rows so two buyers can't oversell)
            $lines = [];
            $subtotal = 0;
            foreach ($cart->items as $item) {
                $product = $item->product;
                $variant = $item->variant_id ? ProductVariant::lockForUpdate()->find($item->variant_id) : null;

                if ($variant && $variant->stock_quantity < $item->quantity) {
                    throw ValidationException::withMessages([
                        'stock' => "Not enough stock for {$product->name} ({$variant->color_name}). Only {$variant->stock_quantity} left.",
                    ]);
                }

                $unit = (float) ($product->sale_price ?? $product->base_price) + (float) ($variant->price_adjustment ?? 0);
                $lineTotal = round($unit * $item->quantity, 2);
                $subtotal += $lineTotal;

                $lines[] = compact('item', 'product', 'variant', 'unit', 'lineTotal');
            }

            $address = Addresses::create(array_merge($data['address'], [
                'customer_id' => $data['customer_id'],
                'label'       => 'Shipping',
                'country'     => $data['address']['country'] ?? 'Cambodia',
                'is_default'  => false,
            ]));

            $tax = round($subtotal * self::TAX_RATE, 2);
            $total = round($subtotal + self::SHIPPING_COST + $tax, 2);

            $order = Order::create([
                'order_number'        => 'GC' . now()->format('ymd') . strtoupper(Str::random(5)),
                'customer_id'         => $data['customer_id'],
                'status'              => 'pending',
                'shipping_address_id' => $address->id,
                'billing_address_id'  => $address->id,
                'subtotal'            => $subtotal,
                'discount_amount'     => 0,
                'shipping_cost'       => self::SHIPPING_COST,
                'tax_amount'          => $tax,
                'total_amount'        => $total,
                'payment_method'      => $data['payment_method'],
                'payment_status'      => 'unpaid',
                'notes'               => $data['notes'] ?? null,
            ]);

            foreach ($lines as $l) {
                OrderItem::create([
                    'order_id'      => $order->id,
                    'product_id'    => $l['product']->id,
                    'variant_id'    => $l['variant']?->id,
                    'product_name'  => $l['product']->name,
                    'variant_color' => $l['variant']?->color_name,
                    'unit_price'    => $l['unit'],
                    'quantity'      => $l['item']->quantity,
                    'line_total'    => $l['lineTotal'],
                ]);
                if ($l['variant']) {
                    $l['variant']->decrement('stock_quantity', $l['item']->quantity);
                }
            }

            Payment::create([
                'order_id' => $order->id,
                'method'   => $data['payment_method'],
                'amount'   => $total,
                'status'   => 'pending',
            ]);

            $cart->delete(); // cart items are removed by the foreign key cascade

            return $order;
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Order placed successfully',
            'data'    => $order->load(['items', 'payments', 'shippingAddress']),
        ], 201);
    }

    // GET /api/customers/{id}/orders
    public function customerOrders($id)
    {
        $orders = Order::with(['items', 'payments', 'shippingAddress'])
            ->where('customer_id', $id)->latest()->get();

        return response()->json(['status' => 'success', 'message' => 'Orders retrieved', 'data' => $orders], 200);
    }

    // POST /api/orders/{id}/pay  -> DEMO payment: marks payment completed and order paid.
    // Replace with a real gateway callback (ABA PayWay / Bakong KHQR) in production.
    public function pay($id)
    {
        $order = Order::with('payments')->findOrFail($id);

        // KHQR orders are confirmed by the bank (KhqrController). The demo button works only on your own computer.
        if ($order->payment_method === 'khqr' && !app()->environment('local', 'testing')) {
            return response()->json(['status' => 'error', 'message' => 'KHQR orders are confirmed automatically by the bank.'], 403);
        }

        if ($order->payment_status === 'paid') {
            return response()->json(['status' => 'error', 'message' => 'Order is already paid'], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update(['payment_status' => 'paid', 'status' => 'paid']);
            $order->payments()->where('status', 'pending')->update([
                'status' => 'completed',
                'paid_at' => now(),
                'transaction_id' => 'DEMO-' . strtoupper(Str::random(10)),
            ]);
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Payment completed',
            'data' => $order->fresh(['items', 'payments', 'shippingAddress']),
        ], 200);
    }
}
