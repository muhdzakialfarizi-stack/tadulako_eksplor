<?php

use App\Http\Controllers\Admin\Auth\AdminSessionController;
use App\Http\Controllers\Admin\BigDataAnalyticsController;
use App\Http\Controllers\Admin\DestinationManageController;
use App\Http\Controllers\Booking\BookingController;
use App\Http\Controllers\Booking\PaymentWebhookController;
use App\Http\Controllers\Booking\TicketController;
use App\Http\Controllers\Partner\CheckInController;
use App\Http\Controllers\Partner\PartnerDashboardController;
use App\Http\Controllers\Partner\PartnerDestinationController;
use App\Http\Controllers\Public\DestinationController;
use App\Http\Controllers\Public\HomeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Landing & Eksplorasi 285 Destinasi Sulawesi Tengah
Route::get('/', HomeController::class)->name('home');
Route::get('/destinations', [DestinationController::class, 'index'])->name('destinations.index');
Route::get('/destinations/{destination:slug}', [DestinationController::class, 'show'])->name('destinations.show');
Route::get('/api/destinations/{destination}/quota', [DestinationController::class, 'checkQuota'])->name('destinations.quota');
Route::post('/api/accommodations/{accommodation}/click', [DestinationController::class, 'trackAccommodationClick'])->name('accommodations.click');

// Midtrans Payment Webhook (CSRF-exempt in bootstrap/app.php)
Route::post('/api/midtrans/webhook', [PaymentWebhookController::class, 'handle'])->name('midtrans.webhook');

// Role-aware dashboard redirect after login
Route::middleware(['auth:web,admin'])->get('/dashboard', function (Request $request) {
    $user = $request->user('admin') ?? $request->user('web') ?? $request->user();

    return redirect()->route($user->dashboardRouteName());
})->name('dashboard');

// Wisatawan (Authenticated) Booking, Payment & H-3 Cancel/Reschedule
Route::middleware(['auth'])->group(function () {
    Route::get('/my-bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::get('/bookings/{booking:booking_code}/checkout', [BookingController::class, 'checkout'])->name('bookings.checkout');
    Route::post('/bookings/{booking:booking_code}/simulate-payment', [BookingController::class, 'simulatePayment'])->name('bookings.simulate');
    Route::post('/bookings/{booking:booking_code}/cancel', [BookingController::class, 'cancel'])->name('bookings.cancel');
    Route::post('/bookings/{booking:booking_code}/reschedule', [BookingController::class, 'reschedule'])->name('bookings.reschedule');

    Route::get('/bookings/{booking:booking_code}/eticket', [TicketController::class, 'show'])->name('bookings.eticket');
    Route::get('/bookings/{booking:booking_code}/eticket/pdf', [TicketController::class, 'downloadPdf'])->name('bookings.eticket.pdf');
});

// Mitra Pengelola Destinasi
Route::middleware(['auth:web,admin', 'role:partner,admin'])->prefix('partner')->name('partner.')->group(function () {
    Route::get('/dashboard', PartnerDashboardController::class)->name('dashboard');
    Route::get('/destinations', [PartnerDestinationController::class, 'index'])->name('destinations.index');
    Route::patch('/destinations/{destination}', [PartnerDestinationController::class, 'update'])->name('destinations.update');
    Route::get('/scanner', [CheckInController::class, 'index'])->name('scanner');
    Route::post('/scanner/verify', [CheckInController::class, 'verify'])->name('scanner.verify');
});

// Portal Autentikasi Khusus Administrator (Guard & Halaman Terpisah)
Route::prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/analytics')->name('home');
    Route::get('/login', [AdminSessionController::class, 'create'])->name('login');
    Route::post('/login', [AdminSessionController::class, 'store'])->name('login.store');
    Route::post('/logout', [AdminSessionController::class, 'destroy'])->name('logout');
});

// Super Admin & Big Data Analytics (25 Chart)
Route::middleware(['admin.auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/analytics', [BigDataAnalyticsController::class, 'index'])->name('analytics');
    Route::post('/analytics/refresh', [BigDataAnalyticsController::class, 'refreshCache'])->name('analytics.refresh');
    Route::get('/destinations', [DestinationManageController::class, 'index'])->name('destinations.index');
    Route::patch('/destinations/{destination}', [DestinationManageController::class, 'update'])->name('destinations.update');
});

require __DIR__.'/settings.php';
