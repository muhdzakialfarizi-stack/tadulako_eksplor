<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AdminAuthenticate
{
    /**
     * Ensure the incoming request is authenticated as an administrator.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::guard('admin')->check()) {
            $admin = Auth::guard('admin')->user();

            if ($admin && $admin->isAdmin()) {
                Auth::shouldUse('admin');

                return $next($request);
            }

            Auth::guard('admin')->logout();
        }

        if (Auth::guard('web')->check()) {
            $webUser = Auth::guard('web')->user();

            if ($webUser && $webUser->isAdmin()) {
                return $next($request);
            }

            if ($request->expectsJson()) {
                return response()->json(['message' => 'Akses ditolak. Khusus Administrator.'], 403);
            }

            return redirect()
                ->route($webUser->dashboardRouteName())
                ->with('toast', [
                    'type' => 'error',
                    'message' => 'Anda tidak memiliki izin mengakses halaman Administrator.',
                ]);
        }

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        return redirect()->guest(route('admin.login'));
    }
}
