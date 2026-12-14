<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    // GET: Get all orders (with Relations)
    function show(){
        $orders = Order::with(['customer', 'items.product', 'shippingAddress'])->latest()->get();
        return response()->json([
            'status' => 'success',
            'message' => 'Order retrieved successfully',
            'data' => $orders
        ], 200);
    }
    // GET: Get order by ID
    function search($id){
        $order = Order::with(['customer', 'items.product', 'shippingAddress', 'billingAddress', 'coupon'])->find($id);
        if($order === null){
            return response()->json([
                'status'=>'error',
                'message'=>'Order not found!!!',
                'data'=>[]
            ],404);
        }
        return response()->json([
            'status'=>'success',
            'message'=>'Order retrieved successfully',
            'data'=>$order
        ], 200);
    }
    // POST: Create new order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id'          => 'required|integer|exists:customers,id',
            'items'                => 'required|array|min:1',
            'items.*.product_id'   => 'required|integer|exists:products,id',
            'items.*.variant_id'   => 'nullable|integer|exists:product_variants,id',
            'items.*.quantity'     => 'required|integer|min:1',
        ]);

        try {
            $order = DB::transaction(function () use ($validated) {
                $totalAmount = 0;
                $preparedItems = [];

                foreach ($validated['items'] as $item) {
                    $product = Product::findOrFail($item['product_id']);
                    $variant = null;

                    if (!empty($item['variant_id'])) {
                        // Lock row របស់ variant ដើម្បីការពារការទិញជាន់គ្នាក្នុងពេលតែមួយ
                        $variant = ProductVariant::lockForUpdate()->findOrFail($item['variant_id']);

                        if ($variant->stock_quantity < $item['quantity']) {
                            throw new \RuntimeException("Insufficient stock for variant SKU: {$variant->sku}");
                        }

                        $variant->decrement('stock_quantity', $item['quantity']);
                        $unitPrice = $product->price + ($variant->price_adjustment ?? 0);
                    } else {
                        $unitPrice = $product->price;
                    }

                    $subtotal = $unitPrice * $item['quantity'];
                    $totalAmount += $subtotal;

                    $preparedItems[] = [
                        'product_id' => $product->id,
                        'variant_id' => $variant?->id,
                        'quantity'   => $item['quantity'],
                        'unit_price' => $unitPrice,
                        'subtotal'   => $subtotal,
                    ];
                }

                $order = Order::create([
                    'customer_id'  => $validated['customer_id'],
                    'total_amount' => $totalAmount,
                    'status'       => 'pending',
                ]);

                foreach ($preparedItems as $row) {
                    OrderItem::create([
                        'order_id'   => $order->id,
                        'product_id' => $row['product_id'],
                        'variant_id' => $row['variant_id'],
                        'quantity'   => $row['quantity'],
                        'unit_price' => $row['unit_price'],
                        'subtotal'   => $row['subtotal'],
                    ]);
                }

                return $order->load('items');
            });

            return response()->json([
                'status'  => 'success',
                'message' => 'Order created successfully',
                'data'    => $order,
            ], 201);
        } catch (\RuntimeException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage(),
                'data'    => [],
            ], 422);
        }
    }
    // PUT: Update order
    function update(Request $request, $id){
        $order = Order::find($id);
        if($order === null){
            return response()->json([
                'status'=>'error',
                'message'=>'Order not found!!!',
                'data'=>[]
            ],404);
        }
        $data = $request->validate([
            'order_number'        => 'sometimes|required|string|max:30|unique:orders,order_number,' . $id,
            'customer_id'         => 'sometimes|required|integer|exists:customers,id',
            'status'              => 'nullable|string|in:pending,paid,processing,shipped,delivered,cancelled',
            'shipping_address_id' => 'required|integer|exists:addresses,id',
            'billing_address_id'  => 'required|integer|exists:addresses,id',
            'coupon_id'           => 'nullable|integer',
            'subtotal'            => 'sometimes|required|numeric',
            'discount_amount'     => 'nullable|numeric',
            'shipping_cost'       => 'nullable|numeric',
            'tax_amount'          => 'nullable|numeric',
            'total_amount'        => 'sometimes|required|numeric',
            'payment_method'      => 'nullable|string|max:50',
            'payment_status'      => 'nullable|string|in:unpaid,paid,failed,refunded',
            'tracking_number'     => 'nullable|string|max:100',
            'notes'               => 'nullable|string'
        ]);
        $order->update($data);
        return response()->json([
            'status'=>'success',
            'message'=>'Order Updated successfully!!!!', 
            'data'=>$order
        ],200);
    }
    // DELETE: Delete order
    function destroy($id){
        $order = Order::find($id);
        if($order === null){
        return response()->json([
            'status'=>'error',
            'message'=>'order not found!!!',
            'data'=>[]
            ],404);
        }
        $order->delete();
        return response()->json([
            'status'=>'success',
            'message'=>'Order Deleted Successfully!!!!'
        ],200);
    }

    function cancelOrder(Request $request, $id){
    try {
        $order = DB::transaction(function () use ($id) {
            // Lock order row ដើម្បីការពារការ cancel ជាន់គ្នា
            $order = Order::with('items')->lockForUpdate()->find($id);

            if (!$order) {
                throw new \DomainException('Order not found', 404);
            }

            if ($order->status === 'cancelled') {
                throw new \RuntimeException('Order is already cancelled', 422);
            }

            if (in_array($order->status, ['completed', 'shipped'])) {
                throw new \RuntimeException("Cannot cancel an order that is already {$order->status}", 422);
            }

            // បូក stock_quantity ត្រឡប់ទៅឱ្យ variant វិញតាមចំនួន item នីមួយៗ
            foreach ($order->items as $item) {
                if (!empty($item->variant_id)) {
                    $variant = ProductVariant::lockForUpdate()->find($item->variant_id);
                    if ($variant) {
                        $variant->increment('stock_quantity', $item->quantity);
                    }
                }
            }

            $order->update([
                'status' => 'cancelled',
            ]);

            return $order->fresh('items');
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Order cancelled and stock restored successfully',
            'data'    => $order,
        ], 200);
        } catch (\DomainException $e) {
        return response()->json([
            'status'  => 'error',
            'message' => $e->getMessage(),
            'data'    => [],
        ], 404);
        } catch (\RuntimeException $e) {
        return response()->json([
            'status'  => 'error',
            'message' => $e->getMessage(),
            'data'    => [],
        ], 422);
        }
    }
}
