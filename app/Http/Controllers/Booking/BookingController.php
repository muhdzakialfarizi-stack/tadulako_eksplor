<?php

namespace App\Http\Controllers\Booking;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingLog;
use App\Models\Destination;
use App\Services\MidtransService;
use App\Services\QuotaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request, QuotaService $quotaService): Response
    {
        $bookings = Booking::query()
            ->with(['destination', 'logs'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(function (Booking $booking) use ($quotaService) {
                $modify = $quotaService->canModifyBooking($booking);

                return [
                    ...$booking->toArray(),
                    'can_modify' => $modify['allowed'],
                    'hours_until_visit' => $modify['hours_until_visit'],
                    'modify_disabled_reason' => $modify['reason'],
                ];
            });

        return Inertia::render('Bookings/MyBookings', [
            'bookings' => $bookings,
        ]);
    }

    public function store(
        Request $request,
        QuotaService $quotaService,
        MidtransService $midtransService,
    ): RedirectResponse {
        $validated = $request->validate([
            'destination_id' => ['required', 'exists:destinations,id'],
            'visit_date' => ['required', 'date', 'after_or_equal:today'],
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
            'simaksi_agreed' => ['boolean'],
            'emergency_contact' => ['nullable', 'string', 'max:80'],
        ]);

        $destination = Destination::findOrFail($validated['destination_id']);
        $simaksiAgreed = (bool) ($validated['simaksi_agreed'] ?? false);

        if ($destination->is_mountain && $destination->requires_simaksi && empty($validated['emergency_contact'])) {
            return back()->with('toast', [
                'type' => 'error',
                'message' => 'Kontak darurat wajib diisi untuk pendakian gunung (SIMAKSI).',
            ]);
        }

        $check = $quotaService->validateBookingAvailability(
            $destination,
            $validated['visit_date'],
            (int) $validated['quantity'],
            $simaksiAgreed
        );

        if (! $check['ok']) {
            return back()->with('toast', [
                'type' => 'error',
                'message' => $check['message'],
            ]);
        }

        $booking = DB::transaction(function () use ($request, $destination, $validated, $simaksiAgreed) {
            $unitPrice = (int) $destination->ticket_price;
            $qty = (int) $validated['quantity'];
            $totalAmount = $unitPrice * $qty;
            $commission = (int) round($totalAmount * 0.05);
            $partnerNet = $totalAmount - $commission;

            $booking = Booking::create([
                'booking_code' => 'TDL-'.now()->format('Ymd').'-'.Str::upper(Str::random(4)),
                'user_id' => $request->user()->id,
                'destination_id' => $destination->id,
                'visit_date' => $validated['visit_date'],
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'total_amount' => $totalAmount,
                'platform_commission' => $commission,
                'partner_net_amount' => $partnerNet,
                'payment_status' => 'pending',
                'booking_status' => 'active',
                'simaksi_agreed' => $simaksiAgreed,
                'emergency_contact' => $validated['emergency_contact'] ?? null,
            ]);

            BookingLog::create([
                'booking_id' => $booking->id,
                'action' => 'created',
                'new_visit_date' => $booking->visit_date,
                'notes' => "Pemesanan {$qty} tiket dibuat untuk tanggal {$validated['visit_date']}.",
                'created_at' => now(),
            ]);

            return $booking;
        });

        $midtransService->createSnapToken($booking);

        return redirect()
            ->route('bookings.checkout', $booking)
            ->with('toast', [
                'type' => 'success',
                'message' => 'Booking berhasil dibuat! Silakan selesaikan pembayaran.',
            ]);
    }

    public function checkout(Request $request, Booking $booking, MidtransService $midtransService): Response|RedirectResponse
    {
        abort_unless($booking->user_id === $request->user()->id || $request->user()->isAdmin(), 403);

        if ($booking->payment_status === 'paid') {
            return redirect()->route('bookings.eticket', $booking);
        }

        $booking->load('destination');
        $snapToken = $midtransService->createSnapToken($booking);

        return Inertia::render('Bookings/Checkout', [
            'booking' => $booking,
            'snapToken' => $snapToken,
            'midtransConfigured' => $midtransService->isConfigured(),
        ]);
    }

    public function simulatePayment(
        Request $request,
        Booking $booking,
        MidtransService $midtransService,
    ): RedirectResponse {
        abort_unless($booking->user_id === $request->user()->id || $request->user()->isAdmin(), 403);

        $validated = $request->validate([
            'payment_method' => ['required', 'in:qris,bank_transfer,gopay,shopeepay,dana'],
        ]);

        $midtransService->simulateLocalPayment($booking, $validated['payment_method']);

        return redirect()
            ->route('bookings.eticket', $booking)
            ->with('toast', [
                'type' => 'success',
                'message' => 'Pembayaran berhasil diverifikasi! E-Ticket QR Code Anda siap digunakan.',
            ]);
    }

    public function cancel(Request $request, Booking $booking, QuotaService $quotaService): RedirectResponse
    {
        abort_unless($booking->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'cancel_reason' => ['required', 'string', 'max:255'],
        ]);

        $check = $quotaService->canModifyBooking($booking);
        if (! $check['allowed']) {
            return back()->with('toast', [
                'type' => 'error',
                'message' => $check['reason'] ?? 'Pembatalan tidak diizinkan.',
            ]);
        }

        $booking->update([
            'booking_status' => 'cancelled',
            'payment_status' => $booking->payment_status === 'paid' ? 'refunded' : 'failed',
            'cancel_reason' => $validated['cancel_reason'],
            'cancelled_at' => now(),
        ]);

        BookingLog::create([
            'booking_id' => $booking->id,
            'action' => 'cancelled',
            'old_visit_date' => $booking->visit_date,
            'notes' => 'Dibatalkan oleh wisatawan (sebelum H-3): '.$validated['cancel_reason'],
            'created_at' => now(),
        ]);

        Cache::flush();

        return back()->with('toast', [
            'type' => 'success',
            'message' => 'Tiket berhasil dibatalkan dan kuota tanggal kunjungan telah dikembalikan.',
        ]);
    }

    public function reschedule(Request $request, Booking $booking, QuotaService $quotaService): RedirectResponse
    {
        abort_unless($booking->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'new_visit_date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $check = $quotaService->canModifyBooking($booking);
        if (! $check['allowed']) {
            return back()->with('toast', [
                'type' => 'error',
                'message' => $check['reason'] ?? 'Reschedule tidak diizinkan.',
            ]);
        }

        $destination = $booking->destination()->firstOrFail();
        $quotaCheck = $quotaService->validateBookingAvailability(
            $destination,
            $validated['new_visit_date'],
            $booking->quantity,
            true,
            $booking->id
        );

        if (! $quotaCheck['ok']) {
            return back()->with('toast', [
                'type' => 'error',
                'message' => $quotaCheck['message'],
            ]);
        }

        $oldDate = $booking->visit_date;

        $booking->update([
            'visit_date' => $validated['new_visit_date'],
            'booking_status' => 'rescheduled',
        ]);

        BookingLog::create([
            'booking_id' => $booking->id,
            'action' => 'rescheduled',
            'old_visit_date' => $oldDate,
            'new_visit_date' => $validated['new_visit_date'],
            'notes' => "Jadwal kunjungan diubah dari {$oldDate->format('Y-m-d')} ke {$validated['new_visit_date']}.",
            'created_at' => now(),
        ]);

        Cache::flush();

        return back()->with('toast', [
            'type' => 'success',
            'message' => 'Jadwal kunjungan berhasil diperbarui ke '.$validated['new_visit_date'].'.',
        ]);
    }
}
