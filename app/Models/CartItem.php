<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CartItem extends Model
{
    protected $table = 'cart_items';
    public $timestamps = false;
    protected $fillable = [
        'cart_id',
        'product_id',
        'variant_id',
        'quantity',
        'added_at'
    ];
    public function cart()
    {
        return $this->belongsTo(Cart::class, 'cart_id');
    }
    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
    public function variant()
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id');
    }
}
