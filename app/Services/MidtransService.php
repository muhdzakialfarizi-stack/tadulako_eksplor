<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingLog;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Midtrans\Config as MidtransConfig;
use Midtrans\Snap;
use Throwable;

class MidtransService
{
    public function isConfigured(): bool
    {
        return filled(config('services.midtrans.server_key'))
            && filled(config('services.midtrans.client_key'));
    }

    public function createSnapToken(Booking $booking): string
    {
        if ($booking->midtrans_snap_token) {
            return $booking->midtrans_snap_token;
        }

        if (! $this->isConfigured()) {
            $token = 'LOCAL-SNAP-'.Str::upper(Str::random(10));
            $booking->update(['midtrans_snap_token' => $token]);

            return $token;
        }

        try {
            $this->bootMidtransConfig();

            $booking->loadMissing(['user', 'destination']);

            $params = [
                'transaction_details' => [
                    'order_id' => $booking->booking_code,
                    'gross_amount' => (int) $booking->total_amount,
                ],
                'item_details' => [
                    [
                        'id' => (string) $booking->destination_id,
                        'price' => (int) $booking->unit_price,
                        'quantity' => (int) $booking->quantity,
                        'name' => Str::limit('Tiket Masuk '.$booking->destination->name, 48, ''),
                    ],
                ],
                'customer_details' => [
                    'first_name' => $booking->user->name,
                    'email' => $booking->user->email,
                    'phone' => $booking->user->phone ?? '081200000000',
                ],
            ];

            $snapToken = Snap::getSnapToken($params);
            $booking->update(['midtrans_snap_token' => $snapToken]);

            return $snapToken;
        } catch (Throwable) {
            // Fallback gracefully to local token if Midtrans sandbox unreachable
            $token = 'LOCAL-SNAP-'.Str::upper(Str::random(10));
            $booking->update(['midtrans_snap_token' => $token]);

            return $token;
        }
    }

    /**
     * @return array{ok: bool, status: string, message: string}
     */
    public function handleWebhook(array $payload): array
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? 'accept');
        $paymentType = (string) ($payload['payment_type'] ?? 'qris');
        $transactionId = (string) ($payload['transaction_id'] ?? '');

        if ($this->isConfigured()) {
            $serverKey = (string) config('services.midtrans.server_key');
            $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
            if (! hash_equals($expectedSignature, $signatureKey)) {
                return ['ok' => false, 'status' => 'invalid_signature', 'message' => 'Signature key Midtrans tidak valid.'];
            }
        }

        $booking = Booking::query()->where('booking_code', $orderId)->first();
        if (! $booking) {
            return ['ok' => false, 'status' => 'not_found', 'message' => 'Booking tidak ditemukan.'];
        }

        $newPaymentStatus = match ($transactionStatus) {
            'capture' => $fraudStatus === 'accept' ? 'paid' : 'pending',
            'settlement' => 'paid',
            'pending' => 'pending',
            'deny', 'cancel' => 'failed',
            'expire' => 'expired',
            'refund', 'partial_refund' => 'refunded',
            default => $booking->payment_status,
        };

        $wasPaid = $booking->payment_status === 'paid';

        $booking->update([
            'payment_status' => $newPaymentStatus,
            'payment_method' => $paymentType ?: $booking->payment_method,
            'midtrans_transaction_id' => $transactionId ?: $booking->midtrans_transaction_id,
        ]);

        if ($newPaymentStatus === 'paid' && ! $wasPaid) {
            BookingLog::create([
                'booking_id' => $booking->id,
                'action' => 'paid',
                'new_visit_date' => $booking->visit_date,
                'notes' => "Pembayaran Midtrans ({$paymentType}) berhasil diverifikasi melalui webhook.",
                'created_at' => now(),
            ]);
            Cache::flush();
        }

        return ['ok' => true, 'status' => $newPaymentStatus, 'message' => 'Webhook diproses.'];
    }

    public function simulateLocalPayment(Booking $booking, string $paymentMethod = 'qris'): Booking
    {
        if ($booking->payment_status !== 'paid') {
            $booking->update([
                'payment_status' => 'paid',
                'payment_method' => $paymentMethod,
                'midtrans_transaction_id' => 'SIM-MDT-'.Str::upper(Str::random(10)),
            ]);

            BookingLog::create([
                'booking_id' => $booking->id,
                'action' => 'paid',
                'new_visit_date' => $booking->visit_date,
                'notes' => "Simulasi pembayaran lokal ({$paymentMethod}) berhasil diverifikasi; komisi platform 5% dicatat.",
                'created_at' => now(),
            ]);

            Cache::flush();
        }

        return $booking->fresh();
    }

    private function bootMidtransConfig(): void
    {
        MidtransConfig::$serverKey = (string) config('services.midtrans.server_key');
        MidtransConfig::$isProduction = (bool) config('services.midtrans.is_production', false);
        MidtransConfig::$isSanitized = (bool) config('services.midtrans.is_sanitized', true);
        MidtransConfig::$is3ds = (bool) config('services.midtrans.is_3ds', true);
    }
}
