<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\BookingLog;
use App\Models\Destination;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BigDataDummyTransactionSeeder extends Seeder
{
    public function run(): void
    {
        BookingLog::query()->delete();
        Booking::query()->delete();

        // Ensure 75 tourist users spanning all 38 Indonesian provinces
        $provinces = [
            'Sulawesi Tengah', 'Sulawesi Tengah', 'Sulawesi Tengah', 'Sulawesi Tengah',
            'DKI Jakarta', 'DKI Jakarta', 'DKI Jakarta',
            'Jawa Barat', 'Jawa Barat', 'Jawa Timur', 'Jawa Timur',
            'Sulawesi Selatan', 'Sulawesi Selatan', 'Sulawesi Utara', 'Sulawesi Utara',
            'Kalimantan Timur', 'Bali', 'DI Yogyakarta', 'Jawa Tengah', 'Sumatera Utara',
            'Banten', 'Sumatera Selatan', 'Riau', 'Kepulauan Riau', 'Lampung',
            'Kalimantan Selatan', 'Kalimantan Barat', 'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat',
            'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Maluku', 'Maluku Utara',
            'Papua', 'Papua Barat', 'Papua Selatan', 'Papua Tengah', 'Papua Pegunungan', 'Papua Barat Daya',
            'Aceh', 'Sumatera Barat', 'Jambi', 'Bengkulu', 'Bangka Belitung',
            'Kalimantan Tengah', 'Kalimantan Utara',
        ];

        $existingTourists = User::query()->where('role', 'tourist')->pluck('id')->all();
        if (count($existingTourists) < 60) {
            $hashedPassword = Hash::make('password');
            $userBatch = [];
            $now = now();
            foreach ($provinces as $i => $province) {
                $num = $i + 1;
                $userBatch[] = [
                    'name' => "Wisatawan Nusantara {$num}",
                    'email' => "traveler{$num}@nusantara.id",
                    'password' => $hashedPassword,
                    'phone' => sprintf('0813%08d', 10000000 + $num),
                    'origin_province' => $province,
                    'role' => 'tourist',
                    'email_verified_at' => $now,
                    'created_at' => $now->copy()->subDays(rand(10, 360)),
                    'updated_at' => $now,
                ];
            }
            User::insertOrIgnore($userBatch);
            $existingTourists = User::query()->where('role', 'tourist')->pluck('id')->all();
        }

        $destinations = Destination::query()->get();
        if ($destinations->isEmpty() || empty($existingTourists)) {
            return;
        }

        $partnerIds = User::query()->where('role', 'partner')->pluck('id')->all();
        $checkerId = $partnerIds[0] ?? null;

        $paymentMethods = ['qris', 'qris', 'qris', 'bank_transfer', 'bank_transfer', 'gopay', 'shopeepay', 'dana'];
        $cancelReasons = [
            'Perubahan jadwal cuti atau pekerjaan mendadak',
            'Kondisi cuaca / perkiraan hujan di lokasi tujuan',
            'Kendala transportasi menuju Sulawesi Tengah',
            'Anggota rombongan sakit sebelum keberangkatan',
            'Mengganti tujuan destinasi lain di sekitar Palu',
        ];

        // Weight popular destinations higher for realistic Pareto distribution
        $popularDestinations = $destinations->take(30)->values();
        $mountainDestinations = $destinations->where('is_mountain', true)->values();

        $bookingsToInsert = [];
        $logsToInsert = [];
        $now = Carbon::now();
        $totalRecords = 2000;

        for ($i = 1; $i <= $totalRecords; $i++) {
            // Pick destination: 50% popular, 12% mountain, 38% all others
            $rollDest = $i % 100;
            if ($rollDest < 50 && $popularDestinations->isNotEmpty()) {
                $dest = $popularDestinations[$i % $popularDestinations->count()];
            } elseif ($rollDest < 62 && $mountainDestinations->isNotEmpty()) {
                $dest = $mountainDestinations[$i % $mountainDestinations->count()];
            } else {
                $dest = $destinations[array_rand($destinations->all())];
            }

            $userId = $existingTourists[array_rand($existingTourists)];

            // Spread created_at over last 365 days; slight boost in recent 30 days & peak hours
            $daysAgo = ($i % 5 === 0) ? rand(0, 30) : rand(0, 364);
            $peakHours = [8, 9, 10, 11, 13, 14, 19, 20, 21, 22];
            $hour = ($i % 4 !== 0) ? $peakHours[array_rand($peakHours)] : rand(0, 23);
            $createdAt = $now->copy()->subDays($daysAgo)->setTime($hour, rand(0, 59), rand(0, 59));

            // Lead time distribution: H-1, H-3, H-7, >H-14
            $leadRoll = $i % 10;
            $leadDays = match (true) {
                $leadRoll <= 2 => rand(1, 2),
                $leadRoll <= 5 => rand(3, 6),
                $leadRoll <= 7 => rand(7, 13),
                default => rand(14, 28),
            };
            $visitDate = $createdAt->copy()->addDays($leadDays)->startOfDay();

            // Keep some bookings active for today & upcoming days so partner dashboard & my-bookings look alive
            if ($i <= 40) {
                $visitDate = $now->copy()->addDays($i % 10)->startOfDay();
                $createdAt = $now->copy()->subDays(rand(4, 10))->setTime($hour, rand(0, 59), 0);
            }

            $qty = ($i % 7 === 0) ? rand(3, 6) : rand(1, 3);
            $unitPrice = (int) $dest->ticket_price;
            $totalAmount = $unitPrice * $qty;
            $commission = (int) round($totalAmount * 0.05);
            $partnerNet = $totalAmount - $commission;

            // Determine status distribution
            $statusRoll = $i % 100;
            $paymentStatus = 'paid';
            $bookingStatus = 'active';
            $paymentMethod = $paymentMethods[$i % count($paymentMethods)];
            $checkedInAt = null;
            $checkedInBy = null;
            $cancelReason = null;
            $cancelledAt = null;

            if ($i <= 40) {
                // Upcoming/today active paid bookings
                $paymentStatus = 'paid';
                $bookingStatus = ($visitDate->isToday() && $i % 2 === 0) ? 'checked_in' : 'active';
                if ($bookingStatus === 'checked_in') {
                    $checkedInAt = $now->copy()->subMinutes(rand(15, 180));
                    $checkedInBy = $checkerId;
                }
            } elseif ($statusRoll < 56) {
                // Paid & Checked-In
                $paymentStatus = 'paid';
                $bookingStatus = $visitDate->isFuture() ? 'active' : 'checked_in';
                if ($bookingStatus === 'checked_in') {
                    $checkedInAt = $visitDate->copy()->setTime(rand(8, 15), rand(0, 59));
                    $checkedInBy = $checkerId;
                }
            } elseif ($statusRoll < 70) {
                // Paid & No-Show (visit date in past) or Active (future)
                $paymentStatus = 'paid';
                $bookingStatus = $visitDate->isFuture() ? 'active' : 'no_show';
            } elseif ($statusRoll < 85) {
                // Cancelled before H-3 (H-4, H-5, H-7, >H-7)
                $paymentStatus = 'refunded';
                $bookingStatus = 'cancelled';
                $cancelDaysBefore = [4, 5, 6, 7, 10, 14][$i % 6];
                $cancelledAt = $visitDate->copy()->subDays($cancelDaysBefore)->setTime(rand(9, 20), rand(0, 59));
                if ($cancelledAt->lt($createdAt)) {
                    $cancelledAt = $createdAt->copy()->addHours(rand(2, 24));
                }
                $cancelReason = $cancelReasons[$i % count($cancelReasons)];
            } elseif ($statusRoll < 94) {
                // Rescheduled
                $paymentStatus = 'paid';
                $bookingStatus = 'rescheduled';
            } else {
                // Expired / Pending
                $paymentStatus = $visitDate->isFuture() ? 'pending' : 'expired';
                $bookingStatus = 'active';
                $paymentMethod = null;
            }

            $bookingCode = sprintf('TDL-%s-%04d', $createdAt->format('Ymd'), $i);

            $bookingsToInsert[] = [
                'booking_code' => $bookingCode,
                'user_id' => $userId,
                'destination_id' => $dest->id,
                'visit_date' => $visitDate->format('Y-m-d'),
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'total_amount' => $totalAmount,
                'platform_commission' => $commission,
                'partner_net_amount' => $partnerNet,
                'payment_status' => $paymentStatus,
                'payment_method' => $paymentMethod,
                'midtrans_snap_token' => null,
                'midtrans_transaction_id' => $paymentStatus === 'paid' || $paymentStatus === 'refunded' ? 'MDT-'.strtoupper(substr(md5($bookingCode), 0, 12)) : null,
                'booking_status' => $bookingStatus,
                'checked_in_at' => $checkedInAt,
                'checked_in_by' => $checkedInBy,
                'simaksi_agreed' => $dest->is_mountain ? true : false,
                'emergency_contact' => $dest->is_mountain ? '0812-8899-0011 (Keluarga)' : null,
                'cancel_reason' => $cancelReason,
                'cancelled_at' => $cancelledAt,
                'created_at' => $createdAt,
                'updated_at' => $cancelledAt ?? $checkedInAt ?? $createdAt,
            ];
        }

        foreach (array_chunk($bookingsToInsert, 250) as $chunk) {
            Booking::insert($chunk);
        }

        // Generate audit trail logs in booking_logs
        $insertedBookings = Booking::query()->select(['id', 'booking_status', 'payment_status', 'visit_date', 'cancel_reason', 'cancelled_at', 'checked_in_at', 'created_at'])->get();
        foreach ($insertedBookings as $b) {
            $logsToInsert[] = [
                'booking_id' => $b->id,
                'action' => 'created',
                'old_visit_date' => null,
                'new_visit_date' => $b->visit_date,
                'notes' => 'Transaksi pemesanan tiket dibuat',
                'created_at' => $b->created_at,
            ];

            if (in_array($b->payment_status, ['paid', 'refunded'], true)) {
                $logsToInsert[] = [
                    'booking_id' => $b->id,
                    'action' => 'paid',
                    'old_visit_date' => null,
                    'new_visit_date' => $b->visit_date,
                    'notes' => 'Pembayaran Midtrans terverifikasi',
                    'created_at' => $b->created_at->copy()->addMinutes(5),
                ];
            }

            if ($b->booking_status === 'checked_in' && $b->checked_in_at) {
                $logsToInsert[] = [
                    'booking_id' => $b->id,
                    'action' => 'checked_in',
                    'old_visit_date' => null,
                    'new_visit_date' => $b->visit_date,
                    'notes' => 'QR E-Ticket divalidasi oleh Mitra',
                    'created_at' => $b->checked_in_at,
                ];
            } elseif ($b->booking_status === 'cancelled' && $b->cancelled_at) {
                $logsToInsert[] = [
                    'booking_id' => $b->id,
                    'action' => 'cancelled',
                    'old_visit_date' => $b->visit_date,
                    'new_visit_date' => null,
                    'notes' => $b->cancel_reason ?? 'Dibatalkan sebelum H-3',
                    'created_at' => $b->cancelled_at,
                ];
            } elseif ($b->booking_status === 'rescheduled') {
                $oldDate = Carbon::parse($b->visit_date)->subDays(3)->format('Y-m-d');
                $logsToInsert[] = [
                    'booking_id' => $b->id,
                    'action' => 'rescheduled',
                    'old_visit_date' => $oldDate,
                    'new_visit_date' => $b->visit_date,
                    'notes' => 'Perubahan jadwal kunjungan (sebelum H-3)',
                    'created_at' => $b->created_at->copy()->addDay(),
                ];
            }
        }

        foreach (array_chunk($logsToInsert, 400) as $chunk) {
            BookingLog::insert($chunk);
        }
    }
}
