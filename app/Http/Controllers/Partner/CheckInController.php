<?php

namespace App\Http\Controllers\Partner;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingLog;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class CheckInController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $destIds = $user->isAdmin()
            ? Destination::pluck('id')->all()
            : Destination::where('partner_id', $user->id)->pluck('id')->all();

        $todayBookings = Booking::query()
            ->with(['destination:id,name,regency', 'user:id,name,origin_province'])
            ->whereIn('destination_id', $destIds)
            ->where('payment_status', 'paid')
            ->whereDate('visit_date', now()->toDateString())
            ->orderByRaw("FIELD(booking_status, 'active', 'rescheduled', 'checked_in', 'cancelled', 'no_show')")
            ->orderByDesc('updated_at')
            ->limit(25)
            ->get();

        return Inertia::render('Partner/Scanner', [
            'todayBookings' => $todayBookings,
        ]);
    }

    public function verify(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'booking_code' => ['required', 'string', 'max:50'],
        ]);

        $code = strtoupper(trim($validated['booking_code']));
        $user = $request->user();

        $booking = Booking::query()
            ->with(['destination', 'user'])
            ->where('booking_code', $code)
            ->first();

        if (! $booking) {
            return response()->json([
                'ok' => false,
                'reason' => 'not_found',
                'message' => "Kode booking {$code} tidak ditemukan di sistem.",
            ], 404);
        }

        if (! $user->isAdmin() && $booking->destination?->partner_id !== $user->id) {
            return response()->json([
                'ok' => false,
                'reason' => 'unauthorized_destination',
                'message' => "Tiket ini untuk {$booking->destination?->name}, bukan destinasi yang Anda kelola.",
                'booking' => $booking,
            ], 403);
        }

        if ($booking->payment_status !== 'paid') {
            return response()->json([
                'ok' => false,
                'reason' => 'unpaid',
                'message' => "Pembayaran belum lunas (status: {$booking->payment_status}).",
                'booking' => $booking,
            ], 422);
        }

        if ($booking->booking_status === 'cancelled') {
            return response()->json([
                'ok' => false,
                'reason' => 'cancelled',
                'message' => 'Tiket ini sudah dibatalkan oleh wisatawan.',
                'booking' => $booking,
            ], 422);
        }

        if ($booking->booking_status === 'checked_in') {
            return response()->json([
                'ok' => false,
                'reason' => 'already_checked_in',
                'message' => 'Tiket sudah digunakan (Check-In pada '.$booking->checked_in_at?->format('d M Y H:i').').',
                'booking' => $booking,
            ], 422);
        }

        if (! $booking->visit_date->isToday()) {
            return response()->json([
                'ok' => false,
                'reason' => 'wrong_date',
                'message' => 'Salah tanggal kunjungan! Tiket berlaku untuk '.$booking->visit_date->format('d M Y').' (hari ini '.now()->format('d M Y').').',
                'booking' => $booking,
            ], 422);
        }

        $booking->update([
            'booking_status' => 'checked_in',
            'checked_in_at' => now(),
            'checked_in_by' => $user->id,
        ]);

        BookingLog::create([
            'booking_id' => $booking->id,
            'action' => 'checked_in',
            'new_visit_date' => $booking->visit_date,
            'notes' => "QR E-Ticket divalidasi oleh {$user->name}.",
            'created_at' => now(),
        ]);

        Cache::flush();

        return response()->json([
            'ok' => true,
            'reason' => 'checked_in',
            'message' => "Check-In Berhasil! {$booking->user->name} ({$booking->quantity} orang) masuk ke {$booking->destination->name}.",
            'booking' => $booking->fresh(['destination', 'user']),
        ]);
    }
}
