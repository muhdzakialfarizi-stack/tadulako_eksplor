<?php

namespace App\Http\Controllers\Partner;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Destination;
use App\Services\QuotaService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PartnerDashboardController extends Controller
{
    public function __invoke(Request $request, QuotaService $quotaService): Response
    {
        $user = $request->user();
        $today = now()->toDateString();

        $destinations = Destination::query()
            ->where('partner_id', $user->id)
            ->orderByDesc('is_mountain')
            ->orderBy('name')
            ->get()
            ->map(function (Destination $dest) use ($quotaService, $today) {
                $remaining = $quotaService->remainingQuota($dest, $today);

                return [
                    ...$dest->toArray(),
                    'remaining_today' => $remaining,
                    'booked_today' => max(0, $dest->daily_quota - $remaining),
                ];
            });

        $destIds = $destinations->pluck('id')->all();

        $paidQuery = Booking::query()
            ->whereIn('destination_id', $destIds)
            ->where('payment_status', 'paid');

        $todayVisitors = (int) (clone $paidQuery)
            ->whereDate('visit_date', $today)
            ->sum('quantity');

        $todayCheckedIn = (int) (clone $paidQuery)
            ->whereDate('visit_date', $today)
            ->where('booking_status', 'checked_in')
            ->sum('quantity');

        $netRevenue = (int) (clone $paidQuery)->sum('partner_net_amount');
        $totalVisitors = (int) (clone $paidQuery)->sum('quantity');

        $recentBookings = Booking::query()
            ->with(['destination:id,name,regency', 'user:id,name,origin_province'])
            ->whereIn('destination_id', $destIds)
            ->orderByDesc('updated_at')
            ->limit(12)
            ->get();

        $monthlyRevenue = Booking::query()
            ->whereIn('destination_id', $destIds)
            ->where('payment_status', 'paid')
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month_key")
            ->selectRaw("DATE_FORMAT(created_at, '%b %y') as month")
            ->selectRaw('SUM(partner_net_amount) as net_revenue')
            ->selectRaw('SUM(quantity) as visitors')
            ->groupBy('month_key', 'month')
            ->orderBy('month_key')
            ->get();

        return Inertia::render('Partner/Dashboard', [
            'destinations' => $destinations,
            'kpis' => [
                'managed_count' => count($destIds),
                'today_visitors' => $todayVisitors,
                'today_checked_in' => $todayCheckedIn,
                'net_revenue' => $netRevenue,
                'total_visitors' => $totalVisitors,
            ],
            'recentBookings' => $recentBookings,
            'monthlyRevenue' => $monthlyRevenue,
        ]);
    }
}
