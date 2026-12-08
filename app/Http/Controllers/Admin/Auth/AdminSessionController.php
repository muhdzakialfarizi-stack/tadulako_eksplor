<?php

namespace App\Http\Controllers\Admin\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminSessionController extends Controller
{
    /**
     * Show the dedicated administrator login page.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        $admin = Auth::guard('admin')->user();

        if ($admin && $admin->isAdmin()) {
            return redirect()->route('admin.analytics');
        }

        return Inertia::render('Admin/Login', [
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Authenticate an administrator into the isolated admin guard.
     */
    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = Str::transliterate(Str::lower($credentials['email']));
        $throttleKey = 'admin-login|'.$email.'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            throw ValidationException::withMessages([
                'email' => [
                    "Terlalu banyak percobaan login admin. Silakan coba lagi dalam {$seconds} detik.",
                ],
            ]);
        }

        $user = User::query()->where('email', $email)->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            RateLimiter::hit($throttleKey, 60);

            throw ValidationException::withMessages([
                'email' => [trans('auth.failed')],
            ]);
        }

        if (! $user->isAdmin()) {
            RateLimiter::hit($throttleKey, 60);

            throw ValidationException::withMessages([
                'email' => [
                    'Akun ini bukan akun Administrator. Silakan masuk melalui halaman Login Peserta (/login).',
                ],
            ]);
        }

        RateLimiter::clear($throttleKey);

        Auth::guard('admin')->login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect()->intended(route('admin.analytics'));
    }

    /**
     * Log the administrator out of the admin guard.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('admin')->logout();

        if (Auth::guard('web')->guest()) {
            $request->session()->invalidate();
        }

        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
