<?php

namespace App\Services;

use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;

class OrderService
{
    /**
     * Cancel an order that was NOT paid and put the items back into stock.
     * (Same stock rule as AdminController::updateOrderStatus → "cancelled".)
     */
    public function cancelUnpaid(int $orderId): Order
    {
        return DB::transaction(function () use ($orderId) {
            $order = Order::with('items')->lockForUpdate()->findOrFail($orderId);

            abort_if($order->payment_status === 'paid', 422, 'This order is already paid.');
            if ($order->status === 'cancelled') return $order; // already done

            foreach ($order->items as $item) {
                if ($item->variant_id) {
                    ProductVariant::where('id', $item->variant_id)->increment('stock_quantity', $item->quantity);
                }
            }

            $order->update(['status' => 'cancelled']);
            $order->payments()->where('status', 'pending')->update([
                'status' => 'cancelled', 'qr_text' => null, 'qr_md5' => null, 'qr_expires_at' => null,
            ]);

            return $order->fresh();
        });
    }
}
