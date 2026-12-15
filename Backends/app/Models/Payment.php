<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $table = 'payments';
    protected $fillable = [
        'order_id',
        'method',
        'amount',
        'status',
        'transaction_id',
        'paid_at',
        'qr_text',
        'qr_md5',
        'qr_expires_at',
    ];
    protected $casts = [
        'qr_expires_at' => 'datetime',
    ];
    // the QR text / md5 are not sent to the browser inside order lists
    protected $hidden = ['qr_text', 'qr_md5'];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }
}
