<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private const LOW_STOCK = 5;

    // Token = HMAC(email|password) with APP_KEY. Changing the admin password invalidates old tokens.
    public static function makeToken(): ?string
    {
        $email = config('admin.email');
        $password = config('admin.password');
        if (!$email || !$password) return null;
        return hash_hmac('sha256', $email . '|' . $password, config('app.key'));
    }

    private function ok($data, $message = 'OK', $code = 200)
    {
        return response()->json(['status' => 'success', 'message' => $message, 'data' => $data], $code);
    }

    private function fail($message, $code = 422)
    {
        return response()->json(['status' => 'error', 'message' => $message], $code);
    }

    // POST /api/admin/login
    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required|string']);

        if (!config('admin.email') || !config('admin.password')) {
            return $this->fail('Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file first (then run: php artisan config:clear).', 500);
        }
        if (!hash_equals((string) config('admin.email'), $data['email']) ||
            !hash_equals((string) config('admin.password'), $data['password'])) {
            return $this->fail('Email or password is incorrect', 401);
        }
        return $this->ok(['token' => self::makeToken(), 'email' => $data['email']], 'Login successful');
    }

    // GET /api/admin/dashboard
    public function dashboard()
    {
        $lowStock = ProductVariant::with('product:id,name')
            ->where('stock_quantity', '<=', self::LOW_STOCK)->orderBy('stock_quantity')->limit(20)->get()
            ->map(fn ($v) => [
                'variant_id' => $v->id, 'product_name' => $v->product?->name,
                'color_name' => $v->color_name, 'stock_quantity' => $v->stock_quantity,
            ]);

        return $this->ok([
            'products'       => Product::count(),
            'customers'      => Customer::count(),
            'orders'         => Order::count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'revenue'        => (float) Order::where('payment_status', 'paid')->sum('total_amount'),
            'total_stock'    => (int) ProductVariant::sum('stock_quantity'),
            'low_stock'      => $lowStock,
            'low_stock_limit' => self::LOW_STOCK,
        ]);
    }

    // ---------- Products ----------
    // GET /api/admin/products
    public function products()
    {
        return $this->ok(Product::with(['variant', 'images', 'category', 'brand'])->latest('id')->get());
    }

    private function productRules($id = null): array
    {
        $req = $id ? 'sometimes|required' : 'required';
        return [
            'name'  => "$req|string|max:255",
            'slug'  => [$id ? 'sometimes' : 'required', 'string', Rule::unique('products', 'slug')->ignore($id)],
            'sku'   => [$id ? 'sometimes' : 'required', 'string', Rule::unique('products', 'sku')->ignore($id)],
            'category_id' => 'nullable|integer|exists:categories,id',
            'brand_id'    => 'nullable|integer|exists:brands,id',
            'description' => 'nullable|string',
            'material'    => 'nullable|string',
            'max_load_kg' => 'nullable|numeric',
            'recline_angle' => 'nullable|string',
            'has_footrest' => 'boolean',
            'has_lumbar_pillow' => 'boolean',
            'has_headrest_pillow' => 'boolean',
            'armrest_type' => 'nullable|string',
            'base_price'  => "$req|numeric|min:0",
            'sale_price'  => 'nullable|numeric|min:0',
        ];
    }

    // POST /api/admin/products  (product + optional variants[])
    public function storeProduct(Request $request)
    {
        $data = $request->validate($this->productRules() + [
            'variants' => 'nullable|array',
            'variants.*.color_name' => 'required|string|max:50',
            'variants.*.color_hex'  => ['nullable', 'string', 'regex:/^#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/'],
            'variants.*.sku'        => 'required|string|max:60|distinct|unique:product_variants,sku',
            'variants.*.price_adjustment' => 'nullable|numeric',
            'variants.*.stock_quantity'   => 'required|integer|min:0',
        ]);

        $product = DB::transaction(function () use ($data) {
            $variants = $data['variants'] ?? [];
            unset($data['variants']);
            $product = Product::create($data);
            foreach ($variants as $v) {
                $product->variant()->create($v + ['is_active' => true]);
            }
            return $product;
        });

        return $this->ok($product->load(['variant', 'images', 'category', 'brand']), 'Product created', 201);
    }

    // PUT /api/admin/products/{id}
    public function updateProduct(Request $request, $id)
    {
        $product = Product::find($id);
        if (!$product) return $this->fail('Product not found', 404);

        $product->update($request->validate($this->productRules($id)));
        return $this->ok($product->fresh(['variant', 'images', 'category', 'brand']), 'Product updated');
    }

    // DELETE /api/admin/products/{id}
    public function destroyProduct($id)
    {
        $product = Product::with('images')->find($id);
        if (!$product) return $this->fail('Product not found', 404);

        try {
            DB::transaction(function () use ($product) {
                $files = $product->images->pluck('image_url')->all();
                $product->delete(); // variants, images, reviews, cart items are removed by foreign key cascade
                foreach ($files as $f) File::delete(public_path($f));
            });
        } catch (QueryException $e) {
            return $this->fail('This product is in customer orders, so it cannot be deleted. Set its stock to 0 or deactivate its variants instead.', 409);
        }
        return $this->ok(null, 'Product deleted');
    }

    // ---------- Variants & stock ----------
    // POST /api/admin/products/{id}/variants
    public function storeVariant(Request $request, $id)
    {
        if (!Product::find($id)) return $this->fail('Product not found', 404);

        $data = $request->validate([
            'color_name' => 'required|string|max:50',
            'color_hex'  => ['nullable', 'string', 'regex:/^#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/'],
            'sku'        => 'required|string|max:60|unique:product_variants,sku',
            'price_adjustment' => 'nullable|numeric',
            'stock_quantity'   => 'required|integer|min:0',
            'is_active'  => 'boolean',
        ]);
        $variant = ProductVariant::create($data + ['product_id' => $id, 'is_active' => $data['is_active'] ?? true]);
        return $this->ok($variant, 'Variant created', 201);
    }

    // PUT /api/admin/variants/{id}
    public function updateVariant(Request $request, $id)
    {
        $variant = ProductVariant::find($id);
        if (!$variant) return $this->fail('Variant not found', 404);

        $variant->update($request->validate([
            'color_name' => 'sometimes|required|string|max:50',
            'color_hex'  => ['nullable', 'string', 'regex:/^#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/'],
            'sku'        => ['sometimes', 'required', 'string', 'max:60', Rule::unique('product_variants', 'sku')->ignore($id)],
            'price_adjustment' => 'nullable|numeric',
            'stock_quantity'   => 'sometimes|required|integer|min:0',
            'is_active'  => 'boolean',
        ]));
        return $this->ok($variant->fresh(), 'Variant updated');
    }

    // POST /api/admin/variants/{id}/stock   body: {"change": 10}  or  {"set": 25}
    public function adjustStock(Request $request, $id)
    {
        $data = $request->validate(['change' => 'nullable|integer', 'set' => 'nullable|integer|min:0']);
        if (!isset($data['change']) && !isset($data['set'])) return $this->fail('Send "change" or "set".');

        return DB::transaction(function () use ($id, $data) {
            $variant = ProductVariant::lockForUpdate()->find($id);
            if (!$variant) return $this->fail('Variant not found', 404);

            $new = isset($data['set']) ? $data['set'] : $variant->stock_quantity + $data['change'];
            if ($new < 0) return $this->fail("Stock cannot go below 0 (current: {$variant->stock_quantity}).");

            $variant->update(['stock_quantity' => $new]);
            return $this->ok($variant, 'Stock updated');
        });
    }

    // DELETE /api/admin/variants/{id}
    public function destroyVariant($id)
    {
        $variant = ProductVariant::with('images')->find($id);
        if (!$variant) return $this->fail('Variant not found', 404);

        $files = $variant->images->pluck('image_url')->all();
        $variant->delete();
        foreach ($files as $f) File::delete(public_path($f));
        return $this->ok(null, 'Variant deleted');
    }

    // ---------- Images ----------
    // POST /api/admin/products/{id}/images  (multipart: image, variant_id?, alt_text?)
    public function storeImage(Request $request, $id)
    {
        if (!Product::find($id)) return $this->fail('Product not found', 404);

        $data = $request->validate([
            'image'      => 'required|image|mimes:jpeg,png,jpg,webp,gif|max:2048',
            'variant_id' => 'nullable|integer|exists:product_variants,id',
            'alt_text'   => 'nullable|string|max:150',
        ]);
        $file = $request->file('image');
        $name = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
        $file->move(public_path('products/images'), $name);

        $image = ProductImage::create([
            'product_id' => $id,
            'variant_id' => $data['variant_id'] ?? null,
            'image_url'  => 'products/images/' . $name,
            'alt_text'   => $data['alt_text'] ?? null,
            'sort_order' => ProductImage::where('product_id', $id)->count(),
        ]);
        return $this->ok($image, 'Image uploaded', 201);
    }

    // DELETE /api/admin/images/{id}
    public function destroyImage($id)
    {
        $image = ProductImage::find($id);
        if (!$image) return $this->fail('Image not found', 404);

        File::delete(public_path($image->image_url));
        $image->delete();
        return $this->ok(null, 'Image deleted');
    }

    // ---------- Categories & brands (quick add) ----------
    public function storeCategory(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:255']);
        $slug = Str::slug($data['name']) ?: Str::random(6);
        if (Category::where('slug', $slug)->exists()) $slug .= '-' . Str::lower(Str::random(3));
        return $this->ok(Category::create(['name' => $data['name'], 'slug' => $slug]), 'Category created', 201);
    }

    public function storeBrand(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:255']);
        return $this->ok(Brand::create($data), 'Brand created', 201);
    }

    // ---------- Orders ----------
    // GET /api/admin/orders
    public function orders()
    {
        return $this->ok(Order::with(['customer', 'items', 'payments', 'shippingAddress'])->latest('id')->get());
    }

    // PUT /api/admin/orders/{id}/status   body: {status, tracking_number?}
    public function updateOrderStatus(Request $request, $id)
    {
        $data = $request->validate([
            'status' => 'required|string|in:pending,paid,processing,shipped,delivered,cancelled',
            'tracking_number' => 'nullable|string|max:100',
        ]);

        return DB::transaction(function () use ($id, $data) {
            $order = Order::with('items')->lockForUpdate()->find($id);
            if (!$order) return $this->fail('Order not found', 404);

            $old = $order->status;
            if ($old === 'cancelled' && $data['status'] !== 'cancelled') {
                return $this->fail('A cancelled order cannot be reopened.');
            }

            $update = ['status' => $data['status']];
            if (array_key_exists('tracking_number', $data)) $update['tracking_number'] = $data['tracking_number'];

            // Cancelling puts the items back into stock
            if ($data['status'] === 'cancelled' && $old !== 'cancelled') {
                foreach ($order->items as $item) {
                    if ($item->variant_id) ProductVariant::where('id', $item->variant_id)->increment('stock_quantity', $item->quantity);
                }
            }
            // Cash on delivery is paid when the order is delivered
            if ($data['status'] === 'delivered' && $order->payment_status === 'unpaid') {
                $update['payment_status'] = 'paid';
                $order->payments()->where('status', 'pending')->update(['status' => 'completed', 'paid_at' => now()]);
            }
            if ($data['status'] === 'paid') $update['payment_status'] = 'paid';

            $order->update($update);
            return $this->ok($order->fresh(['customer', 'items', 'payments', 'shippingAddress']), 'Order updated');
        });
    }
}
