<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user() ?? $request->user('admin') ?? $request->user('web');

        if (! $user) {
            return redirect()->route(in_array('admin', $roles, true) && count($roles) === 1 ? 'admin.login' : 'login');
        }

        if (! in_array($user->role, $roles, true)) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Akses ditolak untuk peran Anda.'], 403);
            }

            return redirect()
                ->route($user->dashboardRouteName())
                ->with('toast', [
                    'type' => 'error',
                    'message' => 'Anda tidak memiliki izin mengakses halaman tersebut.',
                ]);
        }

        return $next($request);
    }
}
