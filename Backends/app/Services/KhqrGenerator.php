<?php

namespace App\Services;

/**
 * Builds a KHQR (Bakong) text for ONE order.
 * The amount and the order number are inside the QR, so the customer cannot change them.
 * Use English letters / numbers for $name, $city and $billNumber.
 */
class KhqrGenerator
{
    private static function tlv(string $tag, string $value): string
    {
        return $tag . str_pad((string) strlen($value), 2, '0', STR_PAD_LEFT) . $value;
    }

    // checksum required at the end of every KHQR (CRC16-CCITT)
    private static function crc16(string $text): string
    {
        $crc = 0xFFFF;
        for ($i = 0, $n = strlen($text); $i < $n; $i++) {
            $crc ^= ord($text[$i]) << 8;
            for ($j = 0; $j < 8; $j++) {
                $crc = ($crc & 0x8000) ? (($crc << 1) ^ 0x1021) : ($crc << 1);
                $crc &= 0xFFFF;
            }
        }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    public static function make(
        string $accountId,   // your Bakong account, e.g. your_name@aclb
        string $name,        // shop name (max 25)
        string $city,        // city (max 15)
        float $amount,
        string $billNumber,  // order number (max 25)
        int $createdMs,
        int $expiresMs,
        string $currency = 'USD' // 'USD' or 'KHR'
    ): string {
        $isKhr = strtoupper($currency) === 'KHR';
        $text =
            self::tlv('00', '01') .
            self::tlv('01', '12') .                                   // 12 = QR with an amount
            self::tlv('29', self::tlv('00', $accountId)) .
            self::tlv('52', '5999') .
            self::tlv('53', $isKhr ? '116' : '840') .                 // 116 = KHR, 840 = USD
            self::tlv('54', $isKhr ? (string) (int) round($amount) : number_format($amount, 2, '.', '')) .
            self::tlv('58', 'KH') .
            self::tlv('59', substr($name, 0, 25)) .
            self::tlv('60', substr($city, 0, 15)) .
            self::tlv('62', self::tlv('01', substr($billNumber, 0, 25)) . self::tlv('03', substr($name, 0, 25))) .
            self::tlv('99', self::tlv('00', (string) $createdMs) . self::tlv('01', (string) $expiresMs)) .
            '6304';

        return $text . self::crc16($text);
    }
}
