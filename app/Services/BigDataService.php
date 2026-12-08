<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class BigDataService
{
    public function getSummaryKpis(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        $key = $this->cacheKey('kpis', $dateFrom, $dateTo, $regency);

        return Cache::remember($key, now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            $paid = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid');

            $totals = (clone $paid)->selectRaw('
                COALESCE(SUM(bookings.total_amount), 0) as gross_revenue,
                COALESCE(SUM(bookings.platform_commission), 0) as platform_commission,
                COALESCE(SUM(bookings.quantity), 0) as total_visitors,
                COUNT(*) as paid_bookings
            ')->first();

            $allCount = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)->count();
            $cancelledCount = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.booking_status', 'cancelled')
                ->count();

            $destinationsCount = DB::table('destinations')
                ->when($regency, fn ($q) => $q->where('regency', $regency))
                ->count();

            $provincesCount = (clone $paid)
                ->join('users', 'users.id', '=', 'bookings.user_id')
                ->distinct('users.origin_province')
                ->count('users.origin_province');

            return [
                'gross_revenue' => (int) ($totals->gross_revenue ?? 0),
                'platform_commission' => (int) ($totals->platform_commission ?? 0),
                'total_visitors' => (int) ($totals->total_visitors ?? 0),
                'paid_bookings' => (int) ($totals->paid_bookings ?? 0),
                'total_bookings' => (int) $allCount,
                'cancellation_rate' => $allCount > 0 ? round(($cancelledCount / $allCount) * 100, 1) : 0.0,
                'destinations_count' => $destinationsCount,
                'provinces_reached' => $provincesCount,
            ];
        });
    }

    public function getTab1Charts(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        return Cache::remember($this->cacheKey('tab1', $dateFrom, $dateTo, $regency), now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            // Chart 1: Total Pendapatan Kotor vs Komisi Platform (5%) per Bulan
            $chart1 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%Y-%m') as month_key")
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%b %Y') as month")
                ->selectRaw('SUM(bookings.total_amount) as gross_revenue')
                ->selectRaw('SUM(bookings.platform_commission) as platform_commission')
                ->selectRaw('SUM(bookings.partner_net_amount) as partner_net')
                ->groupBy('month_key', 'month')
                ->orderBy('month_key')
                ->get()
                ->map(fn ($r) => [
                    'month' => $r->month,
                    'gross_revenue' => (int) $r->gross_revenue,
                    'platform_commission' => (int) $r->platform_commission,
                    'partner_net' => (int) $r->partner_net,
                ])->all();

            // Chart 2: Tren Jumlah Transaksi Booking Harian (30 Hari Terakhir)
            $thirtyDaysAgo = now()->subDays(29)->startOfDay();
            $chart2 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.created_at', '>=', $thirtyDaysAgo)
                ->selectRaw('DATE(bookings.created_at) as date_key')
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%d %b') as date")
                ->selectRaw('COUNT(*) as bookings_count')
                ->selectRaw('SUM(bookings.quantity) as tickets_count')
                ->groupBy('date_key', 'date')
                ->orderBy('date_key')
                ->get()
                ->map(fn ($r) => [
                    'date' => $r->date,
                    'bookings_count' => (int) $r->bookings_count,
                    'tickets_count' => (int) $r->tickets_count,
                ])->all();

            // Chart 3: Distribusi Pendapatan per Kabupaten/Kota (13 Wilayah)
            $chart3 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('destinations.regency')
                ->selectRaw('SUM(bookings.total_amount) as revenue')
                ->selectRaw('COUNT(*) as bookings_count')
                ->groupBy('destinations.regency')
                ->orderByDesc('revenue')
                ->get()
                ->map(fn ($r) => [
                    'regency' => $r->regency,
                    'revenue' => (int) $r->revenue,
                    'bookings_count' => (int) $r->bookings_count,
                ])->all();

            // Chart 4: Perbandingan Nilai Transaksi: Hari Kerja vs Akhir Pekan
            $chart4 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%Y-%m') as month_key")
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%b %y') as month")
                ->selectRaw('SUM(CASE WHEN DAYOFWEEK(bookings.visit_date) IN (1, 7) THEN 0 ELSE bookings.total_amount END) as weekday_revenue')
                ->selectRaw('SUM(CASE WHEN DAYOFWEEK(bookings.visit_date) IN (1, 7) THEN bookings.total_amount ELSE 0 END) as weekend_revenue')
                ->groupBy('month_key', 'month')
                ->orderBy('month_key')
                ->get()
                ->map(fn ($r) => [
                    'month' => $r->month,
                    'weekday_revenue' => (int) $r->weekday_revenue,
                    'weekend_revenue' => (int) $r->weekend_revenue,
                ])->all();

            return [
                'chart1' => $chart1,
                'chart2' => $chart2,
                'chart3' => $chart3,
                'chart4' => $chart4,
            ];
        });
    }

    public function getTab2Charts(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        return Cache::remember($this->cacheKey('tab2', $dateFrom, $dateTo, $regency), now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            // Chart 5: Asal Provinsi Wisatawan (Top 10 Provinsi)
            $chart5 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->join('users', 'users.id', '=', 'bookings.user_id')
                ->where('bookings.payment_status', 'paid')
                ->select('users.origin_province as province')
                ->selectRaw('SUM(bookings.quantity) as visitors')
                ->selectRaw('COUNT(*) as bookings_count')
                ->groupBy('users.origin_province')
                ->orderByDesc('visitors')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'province' => $r->province,
                    'visitors' => (int) $r->visitors,
                    'bookings_count' => (int) $r->bookings_count,
                ])->all();

            // Chart 6: Distribusi Jumlah Pengunjung per Kategori Destinasi
            $chart6 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('destinations.category')
                ->selectRaw('SUM(bookings.quantity) as visitors')
                ->groupBy('destinations.category')
                ->orderByDesc('visitors')
                ->get()
                ->map(fn ($r) => [
                    'category' => $r->category,
                    'visitors' => (int) $r->visitors,
                ])->all();

            // Chart 7: Pola Waktu Pemesanan (Lead Time: H-1, H-3, H-7, >H-14)
            $leadRaw = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->selectRaw('DATEDIFF(bookings.visit_date, DATE(bookings.created_at)) as lead_days')
                ->get();

            $leadBuckets = [
                'H-1 (0–1 Hari)' => 0,
                'H-3 (2–3 Hari)' => 0,
                'H-7 (4–7 Hari)' => 0,
                'H-14 (8–14 Hari)' => 0,
                '> H-14 (15+ Hari)' => 0,
            ];
            foreach ($leadRaw as $row) {
                $d = (int) $row->lead_days;
                if ($d <= 1) {
                    $leadBuckets['H-1 (0–1 Hari)']++;
                } elseif ($d <= 3) {
                    $leadBuckets['H-3 (2–3 Hari)']++;
                } elseif ($d <= 7) {
                    $leadBuckets['H-7 (4–7 Hari)']++;
                } elseif ($d <= 14) {
                    $leadBuckets['H-14 (8–14 Hari)']++;
                } else {
                    $leadBuckets['> H-14 (15+ Hari)']++;
                }
            }
            $chart7 = collect($leadBuckets)->map(fn ($count, $bucket) => [
                'bucket' => $bucket,
                'bookings_count' => $count,
            ])->values()->all();

            // Chart 8: Rasio Wisatawan Baru vs Wisatawan Berulang (Repeat Visitors)
            $userBookingCounts = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('bookings.user_id')
                ->selectRaw('COUNT(*) as total')
                ->groupBy('bookings.user_id')
                ->get();

            $newVisitors = $userBookingCounts->where('total', '=', 1)->count();
            $repeatVisitors = $userBookingCounts->where('total', '>', 1)->count();
            $chart8 = [
                ['segment' => 'Wisatawan Baru (1x)', 'count' => $newVisitors],
                ['segment' => 'Wisatawan Berulang (>1x)', 'count' => $repeatVisitors],
            ];

            return [
                'chart5' => $chart5,
                'chart6' => $chart6,
                'chart7' => $chart7,
                'chart8' => $chart8,
            ];
        });
    }

    public function getTab3Charts(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        return Cache::remember($this->cacheKey('tab3', $dateFrom, $dateTo, $regency), now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            // Chart 9: Top 10 Destinasi Paling Banyak Dikunjungi
            $chart9 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('destinations.name', 'destinations.regency')
                ->selectRaw('SUM(bookings.quantity) as visitors')
                ->groupBy('destinations.id', 'destinations.name', 'destinations.regency')
                ->orderByDesc('visitors')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'name' => $r->name,
                    'regency' => $r->regency,
                    'visitors' => (int) $r->visitors,
                ])->all();

            // Chart 10: Tingkat Okupansi Kuota Harian (% Terisi dari 100/Hari pada Top 8 Destinasi)
            $chart10 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('destinations.name', 'destinations.daily_quota')
                ->selectRaw('COUNT(DISTINCT bookings.visit_date) as active_days')
                ->selectRaw('SUM(bookings.quantity) as total_visitors')
                ->groupBy('destinations.id', 'destinations.name', 'destinations.daily_quota')
                ->orderByDesc('total_visitors')
                ->limit(8)
                ->get()
                ->map(function ($r) {
                    $avgPerDay = $r->active_days > 0 ? ($r->total_visitors / $r->active_days) : 0;
                    $filledPct = min(100, round(($avgPerDay / max(1, $r->daily_quota)) * 100, 1));

                    return [
                        'name' => mb_strimwidth($r->name, 0, 22, '…'),
                        'filled_pct' => $filledPct,
                        'remaining_pct' => round(100 - $filledPct, 1),
                    ];
                })->all();

            // Chart 11: Rasio Status Tiket: Paid vs Checked-In vs No-Show per Bulan
            $chart11 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%Y-%m') as month_key")
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%b %y') as month")
                ->selectRaw("SUM(CASE WHEN bookings.booking_status = 'checked_in' THEN 1 ELSE 0 END) as checked_in")
                ->selectRaw("SUM(CASE WHEN bookings.booking_status IN ('active', 'rescheduled') THEN 1 ELSE 0 END) as active_paid")
                ->selectRaw("SUM(CASE WHEN bookings.booking_status = 'no_show' THEN 1 ELSE 0 END) as no_show")
                ->groupBy('month_key', 'month')
                ->orderBy('month_key')
                ->get()
                ->map(fn ($r) => [
                    'month' => $r->month,
                    'checked_in' => (int) $r->checked_in,
                    'active_paid' => (int) $r->active_paid,
                    'no_show' => (int) $r->no_show,
                ])->all();

            // Chart 12: Statistik Kunjungan & Kepatuhan SIMAKSI Khusus 7 Destinasi Gunung
            $mountainBase = DB::table('destinations')
                ->leftJoin('bookings', function ($join) use ($dateFrom, $dateTo) {
                    $join->on('destinations.id', '=', 'bookings.destination_id')
                        ->where('bookings.payment_status', '=', 'paid');
                    if ($dateFrom) {
                        $join->whereDate('bookings.created_at', '>=', $dateFrom);
                    }
                    if ($dateTo) {
                        $join->whereDate('bookings.created_at', '<=', $dateTo);
                    }
                })
                ->where('destinations.is_mountain', true)
                ->when($regency, fn ($q) => $q->where('destinations.regency', $regency))
                ->select('destinations.name', 'destinations.mountain_status')
                ->selectRaw('COALESCE(SUM(bookings.quantity), 0) as total_visitors')
                ->selectRaw('COALESCE(SUM(CASE WHEN bookings.simaksi_agreed = 1 THEN bookings.quantity ELSE 0 END), 0) as simaksi_compliant')
                ->groupBy('destinations.id', 'destinations.name', 'destinations.mountain_status')
                ->orderByDesc('total_visitors')
                ->get();

            $chart12 = $mountainBase->map(fn ($r) => [
                'name' => str_replace('Gunung ', 'G. ', $r->name),
                'total_visitors' => (int) $r->total_visitors,
                'simaksi_compliant' => (int) $r->simaksi_compliant,
                'mountain_status' => $r->mountain_status,
            ])->all();

            return [
                'chart9' => $chart9,
                'chart10' => $chart10,
                'chart11' => $chart11,
                'chart12' => $chart12,
            ];
        });
    }

    public function getTab4Charts(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        return Cache::remember($this->cacheKey('tab4', $dateFrom, $dateTo, $regency), now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            // Chart 13: Tren Tingkat Pembatalan (Cancellation Rate) Bulanan
            $monthlyTotals = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%Y-%m') as month_key")
                ->selectRaw("DATE_FORMAT(bookings.created_at, '%b %y') as month")
                ->selectRaw('COUNT(*) as total_count')
                ->selectRaw("SUM(CASE WHEN bookings.booking_status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_count")
                ->selectRaw("SUM(CASE WHEN bookings.payment_status = 'paid' AND bookings.booking_status != 'rescheduled' THEN 1 ELSE 0 END) as paid_count")
                ->selectRaw("SUM(CASE WHEN bookings.booking_status = 'rescheduled' THEN 1 ELSE 0 END) as rescheduled_count")
                ->groupBy('month_key', 'month')
                ->orderBy('month_key')
                ->get();

            $chart13 = $monthlyTotals->map(fn ($r) => [
                'month' => $r->month,
                'cancellation_rate' => $r->total_count > 0 ? round(($r->cancelled_count / $r->total_count) * 100, 1) : 0,
                'cancelled_count' => (int) $r->cancelled_count,
            ])->all();

            // Chart 14: Perbandingan Jumlah Booking Berhasil vs Dibatalkan vs Di-Reschedule
            $chart14 = $monthlyTotals->map(fn ($r) => [
                'month' => $r->month,
                'paid' => (int) $r->paid_count,
                'cancelled' => (int) $r->cancelled_count,
                'rescheduled' => (int) $r->rescheduled_count,
            ])->all();

            // Chart 15: Alasan Utama Pembatalan Tiket Wisatawan
            $chart15 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.booking_status', 'cancelled')
                ->whereNotNull('bookings.cancel_reason')
                ->select('bookings.cancel_reason as reason')
                ->selectRaw('COUNT(*) as count')
                ->groupBy('bookings.cancel_reason')
                ->orderByDesc('count')
                ->get()
                ->map(fn ($r) => [
                    'reason' => $r->reason,
                    'count' => (int) $r->count,
                ])->all();

            // Chart 16: Dampak Finansial Pembatalan & Refund per Kabupaten/Kota
            $chart16 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.booking_status', 'cancelled')
                ->select('destinations.regency')
                ->selectRaw('SUM(bookings.total_amount) as refund_amount')
                ->selectRaw('COUNT(*) as cancelled_count')
                ->groupBy('destinations.regency')
                ->orderByDesc('refund_amount')
                ->get()
                ->map(fn ($r) => [
                    'regency' => $r->regency,
                    'refund_amount' => (int) $r->refund_amount,
                    'cancelled_count' => (int) $r->cancelled_count,
                ])->all();

            return [
                'chart13' => $chart13,
                'chart14' => $chart14,
                'chart15' => $chart15,
                'chart16' => $chart16,
            ];
        });
    }

    public function getTab5Charts(?string $dateFrom, ?string $dateTo, ?string $regency): array
    {
        return Cache::remember($this->cacheKey('tab5', $dateFrom, $dateTo, $regency), now()->addMinutes(5), function () use ($dateFrom, $dateTo, $regency) {
            // Chart 17: Distribusi Rekomendasi Jenis Kendaraan Terpopuler
            $chart17 = DB::table('vehicle_recommendations')
                ->join('destinations', 'destinations.id', '=', 'vehicle_recommendations.destination_id')
                ->when($regency, fn ($q) => $q->where('destinations.regency', $regency))
                ->select('vehicle_recommendations.vehicle_type')
                ->selectRaw('COUNT(*) as count')
                ->groupBy('vehicle_recommendations.vehicle_type')
                ->orderByDesc('count')
                ->get()
                ->map(fn ($r) => [
                    'vehicle_type' => str_replace('_', ' ', $r->vehicle_type),
                    'count' => (int) $r->count,
                ])->all();

            // Chart 18: Perbandingan Minat Kunjungan: Penginapan On-Site vs Tanpa On-Site
            $chart18 = $this->baseBookingsQuery($dateFrom, $dateTo, $regency)
                ->where('bookings.payment_status', 'paid')
                ->select('destinations.category')
                ->selectRaw('SUM(CASE WHEN destinations.has_onsite_lodging = 1 THEN bookings.quantity ELSE 0 END) as with_onsite')
                ->selectRaw('SUM(CASE WHEN destinations.has_onsite_lodging = 0 THEN bookings.quantity ELSE 0 END) as without_onsite')
                ->groupBy('destinations.category')
                ->orderByDesc('with_onsite')
                ->get()
                ->map(fn ($r) => [
                    'category' => $r->category,
                    'with_onsite' => (int) $r->with_onsite,
                    'without_onsite' => (int) $r->without_onsite,
                ])->all();

            // Chart 19: Top 10 Penginapan/Hotel Terdekat Paling Sering Dilihat (Click-Through)
            $chart19 = DB::table('accommodations')
                ->when($regency, fn ($q) => $q->where('regency', $regency))
                ->select('name', 'regency', 'type', 'click_count')
                ->orderByDesc('click_count')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'name' => $r->name,
                    'regency' => $r->regency,
                    'type' => $r->type,
                    'click_count' => (int) $r->click_count,
                ])->all();

            // Chart 20: Sebaran Kepadatan Destinasi & Rata-rata Harga Tiket per Kabupaten/Kota
            $chart20 = DB::table('destinations')
                ->when($regency, fn ($q) => $q->where('regency', $regency))
                ->select('regency')
                ->selectRaw('COUNT(*) as destination_count')
                ->selectRaw('ROUND(AVG(ticket_price)) as avg_ticket_price')
                ->groupBy('regency')
                ->orderByDesc('destination_count')
                ->get()
                ->map(fn ($r) => [
                    'regency' => $r->regency,
                    'destination_count' => (int) $r->destination_count,
                    'avg_ticket_price' => (int) $r->avg_ticket_price,
                ])->all();

            return [
                'chart17' => $chart17,
                'chart18' => $chart18,
                'chart19' => $chart19,
                'chart20' => $chart20,
            ];
        });
    }

    private function baseBookingsQuery(?string $dateFrom, ?string $dateTo, ?string $regency): Builder
    {
        return DB::table('bookings')
            ->join('destinations', 'destinations.id', '=', 'bookings.destination_id')
            ->when($dateFrom, fn ($q) => $q->whereDate('bookings.created_at', '>=', Carbon::parse($dateFrom)->toDateString()))
            ->when($dateTo, fn ($q) => $q->whereDate('bookings.created_at', '<=', Carbon::parse($dateTo)->toDateString()))
            ->when($regency, fn ($q) => $q->where('destinations.regency', $regency));
    }

    private function cacheKey(string $section, ?string $dateFrom, ?string $dateTo, ?string $regency): string
    {
        return sprintf(
            'bigdata:%s:%s:%s:%s',
            $section,
            $dateFrom ?: 'all',
            $dateTo ?: 'all',
            $regency ? md5($regency) : 'all'
        );
    }
}
