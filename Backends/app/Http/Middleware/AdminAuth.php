<?php

namespace App\Http\Middleware;

use App\Http\Controllers\AdminController;
use Closure;
use Illuminate\Http\Request;

class AdminAuth
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();
        $expected = AdminController::makeToken();

        if (!$token || !$expected || !hash_equals($expected, $token)) {
            return response()->json(['status' => 'error', 'message' => 'Admin login required'], 401);
        }
        return $next($request);
    }
}
