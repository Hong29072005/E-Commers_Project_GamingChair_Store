<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Services\BakongClient;
use App\Services\KhqrGenerator;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Dynamic KHQR payment for the React checkout page.
 * (Your existing PaymentController is the plain CRUD for /payments, so this one has its own name.)
 */
class KhqrController extends Controller
{
    public function __construct(private BakongClient $bakong, private OrderService $orders) {}

    // The customer may only touch his own order (this project sends customer_id from the browser).
    private function findOrder(Request $request, $id): Order
    {
        $order = Order::findOrFail($id);
        abort_unless((int) $request->input('customer_id') === (int) $order->customer_id, 403, 'This order is not yours.');
        return $order;
    }

    private function khqrPayment(Order $order): Payment
    {
        return $order->payments()->where('method', 'khqr')->latest('id')->first()
            ?? $order->payments()->create(['method' => 'khqr', 'amount' => $order->total_amount, 'status' => 'pending']);
    }

    private function respond(Order $order, Payment $payment)
    {
        $expires = $payment->qr_expires_at;
        return response()->json([
            'status'  => 'success',
            'message' => 'OK',
            'data'    => [
                'order_id'       => $order->id,
                'order_number'   => $order->order_number,
                'qr'             => $payment->qr_text,
                'amount'         => (float) $order->total_amount,   // always the amount saved in the database
                'currency'       => config('services.bakong.currency', 'USD'),
                'expires_in'     => $expires ? max(0, $expires->getTimestamp() - time()) : 0,
                'payment_status' => $order->payment_status,
                'status'         => $order->status,
            ],
        ]);
    }

    private function qrIsValid(Payment $payment): bool
    {
        return $payment->qr_text && $payment->qr_expires_at && $payment->qr_expires_at->isFuture();
    }

    /** POST /api/orders/{id}/khqr → create (or reuse) the QR of this order */
    public function create(Request $request, $id)
    {
        $order = $this->findOrder($request, $id);
        abort_if($order->status === 'cancelled', 422, 'This order is cancelled.');
        abort_unless($order->payment_method === 'khqr', 422, 'This order does not use KHQR.');
        abort_if(!config('services.bakong.account_id'), 500, 'KHQR is not set up yet: add BAKONG_ACCOUNT_ID to the .env file.');

        $payment = $this->khqrPayment($order);

        // already paid, or the QR is still valid → give the same QR back (safe to call many times)
        if ($order->payment_status !== 'paid' && !$this->qrIsValid($payment)) {
            $minutes   = (int) config('services.bakong.qr_minutes', 10);
            $createdMs = (int) round(microtime(true) * 1000);
            $qr = KhqrGenerator::make(
                config('services.bakong.account_id'),
                config('services.bakong.merchant_name'),
                config('services.bakong.city'),
                (float) $order->total_amount,
                (string) $order->order_number,
                $createdMs,
                $createdMs + $minutes * 60 * 1000,
                config('services.bakong.currency', 'USD')
            );
            $payment->update([
                'qr_text'       => $qr,
                'qr_md5'        => md5($qr),
                'qr_expires_at' => now()->addMinutes($minutes),
            ]);
        }

        return $this->respond($order->fresh(), $payment->fresh());
    }

    /** GET /api/orders/{id}/payment-status → the page asks this every 3 seconds */
    public function status(Request $request, $id)
    {
        $order   = $this->findOrder($request, $id);
        $payment = $this->khqrPayment($order);

        $canCheck = $order->payment_status !== 'paid'
            && $order->status !== 'cancelled'
            && $payment->qr_md5
            && $payment->qr_expires_at
            && $payment->qr_expires_at->copy()->addMinutes(2)->isFuture(); // 2 minutes grace

        // ask the bank at most once every 2 seconds per order
        if ($canCheck && Cache::add("khqr-check-{$order->id}", 1, 2)) {
            $tx = $this->bakong->findPaid($payment->qr_md5, (float) $order->total_amount, config('services.bakong.currency', 'USD'));
            if ($tx !== null) {
                $this->markPaid($order->id, $tx['hash'] ?? ('KHQR-' . $payment->qr_md5));
            }
        }

        return $this->respond($order->fresh(), $payment->fresh());
    }

    private function markPaid(int $orderId, string $transactionId): void
    {
        DB::transaction(function () use ($orderId, $transactionId) {
            $order = Order::lockForUpdate()->find($orderId);
            if ($order->payment_status === 'paid' || $order->status === 'cancelled') return;

            // same fields your CheckoutController::pay() sets
            $order->update(['payment_status' => 'paid', 'status' => 'paid']);
            $order->payments()->where('status', 'pending')->update([
                'status' => 'completed', 'paid_at' => now(), 'transaction_id' => $transactionId,
            ]);
        });
    }

    /** POST /api/orders/{id}/cancel-unpaid → the customer pressed "Edit order" */
    public function cancelUnpaid(Request $request, $id)
    {
        $order = $this->findOrder($request, $id);
        abort_unless($order->payment_method === 'khqr', 422, 'Only KHQR orders can be cancelled here.');

        $this->orders->cancelUnpaid($order->id);

        return response()->json(['status' => 'success', 'message' => 'Order cancelled', 'data' => ['cancelled' => true]]);
    }
}
