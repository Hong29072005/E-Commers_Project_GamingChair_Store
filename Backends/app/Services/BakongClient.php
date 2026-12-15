<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/** Asks the Bakong API whether a KHQR (found by its md5) has been paid. */
class BakongClient
{
    /**
     * Returns the bank's transaction data when the QR was paid with the right amount, otherwise null.
     */
    public function findPaid(string $md5, float $amount, string $currency): ?array
    {
        $url = rtrim(config('services.bakong.url'), '/') . '/v1/check_transaction_by_md5';

        try {
            $res = Http::withToken((string) config('services.bakong.token'))
                ->acceptJson()->timeout(10)
                ->post($url, ['md5' => $md5]);
        } catch (\Throwable $e) {
            Log::warning('Bakong check failed: ' . $e->getMessage());
            return null; // network problem → "not paid yet", the page asks again in a few seconds
        }

        if (!$res->successful()) {
            Log::warning('Bakong check HTTP ' . $res->status());
            return null;
        }

        $json = $res->json();
        if (($json['responseCode'] ?? 1) !== 0) {
            return null; // 0 = the transaction exists (paid)
        }

        // safety: the money that arrived must match the order
        $data = $json['data'] ?? [];
        if (isset($data['amount']) && abs((float) $data['amount'] - $amount) > 0.009) return null;
        if (isset($data['currency']) && strtoupper($data['currency']) !== strtoupper($currency)) return null;

        return $data;
    }
}
