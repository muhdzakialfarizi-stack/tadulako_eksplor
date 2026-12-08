<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Destination;
use Carbon\Carbon;

class QuotaService
{
    public function bookedQuantity(Destination $destination, string $visitDate, ?int $excludeBookingId = null): int
    {
        return (int) Booking::query()
            ->where('destination_id', $destination->id)
            ->whereDate('visit_date', $visitDate)
            ->whereNotIn('booking_status', ['cancelled'])
            ->where(function ($query) {
                $query->where('payment_status', 'paid')
                    ->orWhere(function ($q) {
                        $q->where('payment_status', 'pending')
                            ->where('created_at', '>=', now()->subMinutes(60));
                    });
            })
            ->when($excludeBookingId, fn ($q) => $q->where('id', '!=', $excludeBookingId))
            ->sum('quantity');
    }

    public function remainingQuota(Destination $destination, string $visitDate, ?int $excludeBookingId = null): int
    {
        $booked = $this->bookedQuantity($destination, $visitDate, $excludeBookingId);

        return max(0, $destination->daily_quota - $booked);
    }

    /**
     * @return array{ok: bool, remaining: int, message: string}
     */
    public function validateBookingAvailability(
        Destination $destination,
        string $visitDate,
        int $quantity,
        bool $simaksiAgreed = false,
        ?int $excludeBookingId = null,
    ): array {
        if (! $destination->is_active) {
            return [
                'ok' => false,
                'remaining' => 0,
                'message' => 'Destinasi ini sedang tidak aktif menerima pemesanan.',
            ];
        }

        if (Carbon::parse($visitDate)->startOfDay()->lt(now()->startOfDay())) {
            return [
                'ok' => false,
                'remaining' => 0,
                'message' => 'Tanggal kunjungan tidak boleh di masa lalu.',
            ];
        }

        if ($destination->is_mountain) {
            if ($destination->mountain_status === 'closed') {
                return [
                    'ok' => false,
                    'remaining' => 0,
                    'message' => "Jalur pendakian {$destination->name} sedang TUTUP sementara demi keselamatan.",
                ];
            }

            if ($destination->requires_simaksi && ! $simaksiAgreed) {
                return [
                    'ok' => false,
                    'remaining' => $this->remainingQuota($destination, $visitDate, $excludeBookingId),
                    'message' => 'Anda wajib menyetujui persyaratan SIMAKSI sebelum melanjutkan pemesanan destinasi gunung.',
                ];
            }
        }

        $remaining = $this->remainingQuota($destination, $visitDate, $excludeBookingId);

        if ($quantity < 1 || $quantity > $remaining) {
            return [
                'ok' => false,
                'remaining' => $remaining,
                'message' => $remaining === 0
                    ? 'Kuota harian pada tanggal tersebut sudah penuh.'
                    : "Jumlah tiket melebihi sisa kuota. Tersisa {$remaining} dari {$destination->daily_quota} kuota.",
            ];
        }

        return [
            'ok' => true,
            'remaining' => $remaining,
            'message' => "Tersedia — Sisa {$remaining}/{$destination->daily_quota} kuota.",
        ];
    }

    /**
     * Validasi aturan H-3 (minimal 72 jam sebelum tanggal kunjungan).
     *
     * @return array{allowed: bool, hours_until_visit: int, reason: string|null}
     */
    public function canModifyBooking(Booking $booking): array
    {
        if ($booking->booking_status === 'checked_in') {
            return [
                'allowed' => false,
                'hours_until_visit' => 0,
                'reason' => 'Tiket yang sudah di-Check-In tidak dapat dibatalkan atau dijadwal ulang.',
            ];
        }

        if ($booking->booking_status === 'cancelled') {
            return [
                'allowed' => false,
                'hours_until_visit' => 0,
                'reason' => 'Tiket ini sudah dibatalkan sebelumnya.',
            ];
        }

        if ($booking->payment_status !== 'paid') {
            return [
                'allowed' => true,
                'hours_until_visit' => (int) now()->diffInHours(Carbon::parse($booking->visit_date)->startOfDay(), false),
                'reason' => null,
            ];
        }

        $hoursUntilVisit = (int) now()->diffInHours(Carbon::parse($booking->visit_date)->startOfDay(), false);
        $allowed = $hoursUntilVisit >= 72;

        return [
            'allowed' => $allowed,
            'hours_until_visit' => $hoursUntilVisit,
            'reason' => $allowed
                ? null
                : 'Pembatalan atau Reschedule hanya dapat dilakukan maksimal sebelum H-3 (minimal 72 jam sebelum tanggal kunjungan).',
        ];
    }
}
