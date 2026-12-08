<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Destination;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $featured = Destination::query()
            ->where('is_active', true)
            ->withCount(['bookings as paid_bookings_count' => fn ($q) => $q->where('payment_status', 'paid')])
            ->orderByDesc('has_onsite_lodging')
            ->orderByDesc('paid_bookings_count')
            ->limit(6)
            ->get();

        $mountains = Destination::query()
            ->where('is_mountain', true)
            ->orderByDesc('elevation_mdpl')
            ->get();

        $regencies = Destination::query()
            ->select('regency')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('regency')
            ->orderByDesc('total')
            ->get();

        $categories = Destination::query()
            ->select('category')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('category')
            ->orderByDesc('total')
            ->get();

        $stats = [
            'total_destinations' => Destination::count(),
            'total_regencies' => $regencies->count(),
            'total_mountains' => $mountains->count(),
            'onsite_lodging_count' => Destination::where('has_onsite_lodging', true)->count(),
            'total_bookings' => Booking::where('payment_status', 'paid')->count(),
        ];

        return Inertia::render('Home', [
            'featured' => $featured,
            'mountains' => $mountains,
            'regencies' => $regencies,
            'categories' => $categories,
            'stats' => $stats,
        ]);
    }
}
