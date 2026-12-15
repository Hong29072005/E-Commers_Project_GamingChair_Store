<?php

namespace App\Console\Commands;

use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Console\Command;

class CancelExpiredKhqrOrders extends Command
{
    protected $signature = 'orders:cancel-unpaid-khqr {--minutes=30 : cancel KHQR orders unpaid for this long}';
    protected $description = 'Cancel KHQR orders nobody paid, and put the items back into stock';

    public function handle(OrderService $orders): int
    {
        $ids = Order::where('payment_method', 'khqr')
            ->where('payment_status', 'unpaid')
            ->where('status', 'pending')
            ->where('created_at', '<', now()->subMinutes((int) $this->option('minutes')))
            // do not touch an order whose QR is still being used
            ->whereDoesntHave('payments', fn ($q) => $q->where('qr_expires_at', '>', now()->subMinutes(2)))
            ->pluck('id');

        foreach ($ids as $id) {
            $orders->cancelUnpaid($id);
        }

        $this->info("Cancelled {$ids->count()} unpaid KHQR order(s).");
        return self::SUCCESS;
    }
}
