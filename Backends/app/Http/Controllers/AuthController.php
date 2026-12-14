<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // POST /api/auth/register
    public function register(Request $request)
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name'  => 'required|string|max:255',
            'email'      => 'required|string|email|max:255|unique:customers,email',
            'phone'      => 'nullable|string|max:20',
            'password'   => 'required|string|min:8',
        ]);

        $customer = Customer::create([
            'first_name'    => $data['first_name'],
            'last_name'     => $data['last_name'],
            'email'         => $data['email'],
            'phone'         => $data['phone'] ?? null,
            'password_hash' => Hash::make($data['password']),
            'is_active'     => true,
        ]);

        return response()->json([
            'status' => 'success', 'message' => 'Registered successfully', 'data' => $customer,
        ], 201);
    }

    // POST /api/auth/login
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $customer = Customer::where('email', $data['email'])->first();

        if (!$customer || !Hash::check($data['password'], $customer->password_hash)) {
            return response()->json(['status' => 'error', 'message' => 'Email or password is incorrect'], 401);
        }
        if (!$customer->is_active) {
            return response()->json(['status' => 'error', 'message' => 'This account is disabled'], 403);
        }

        return response()->json([
            'status' => 'success', 'message' => 'Login successful', 'data' => $customer,
        ], 200);
    }
}
