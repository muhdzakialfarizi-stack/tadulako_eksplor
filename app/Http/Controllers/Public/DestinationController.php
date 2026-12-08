<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Accommodation;
use App\Models\Destination;
use App\Services\QuotaService;
use App\Services\RecommendationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DestinationController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->string('search')),
            'regency' => (string) $request->string('regency'),
            'category' => (string) $request->string('category'),
            'max_price' => $request->filled('max_price') ? (int) $request->input('max_price') : null,
            'onsite' => $request->boolean('onsite'),
            'mountain' => $request->boolean('mountain'),
        ];

        $query = Destination::query()
            ->where('is_active', true)
            ->with('primaryVehicleRecommendation')
            ->when($filters['search'] !== '', function ($q) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('name', 'like', $term)
                        ->orWhere('regency', 'like', $term)
                        ->orWhere('category', 'like', $term);
                });
            })
            ->when($filters['regency'] !== '', fn ($q) => $q->where('regency', $filters['regency']))
            ->when($filters['category'] !== '', fn ($q) => $q->where('category', $filters['category']))
            ->when($filters['max_price'] !== null, fn ($q) => $q->where('ticket_price', '<=', $filters['max_price']))
            ->when($filters['onsite'], fn ($q) => $q->where('has_onsite_lodging', true))
            ->when($filters['mountain'], fn ($q) => $q->where('is_mountain', true));

        $destinations = (clone $query)
            ->orderByDesc('is_mountain')
            ->orderByDesc('has_onsite_lodging')
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $mapMarkers = (clone $query)
            ->select(['id', 'name', 'slug', 'regency', 'category', 'latitude', 'longitude', 'ticket_price', 'has_onsite_lodging', 'is_mountain', 'mountain_status'])
            ->get();

        $regencies = Destination::query()->distinct()->orderBy('regency')->pluck('regency');
        $categories = Destination::query()->distinct()->orderBy('category')->pluck('category');

        return Inertia::render('Destinations/Index', [
            'destinations' => $destinations,
            'mapMarkers' => $mapMarkers,
            'filters' => $filters,
            'regencies' => $regencies,
            'categories' => $categories,
            'totalMatching' => $mapMarkers->count(),
        ]);
    }

    public function show(
        Destination $destination,
        RecommendationService $recommendationService,
        QuotaService $quotaService,
    ): Response {
        $today = now()->toDateString();
        $remainingToday = $quotaService->remainingQuota($destination, $today);

        $vehicles = $recommendationService->getVehicleRecommendations($destination);
        $nearbyAccommodations = $recommendationService->getNearbyAccommodations($destination, 5);

        return Inertia::render('Destinations/Show', [
            'destination' => $destination,
            'vehicles' => $vehicles,
            'nearbyAccommodations' => $nearbyAccommodations,
            'initialDate' => $today,
            'initialRemainingQuota' => $remainingToday,
        ]);
    }

    public function checkQuota(Request $request, Destination $destination, QuotaService $quotaService): JsonResponse
    {
        $validated = $request->validate([
            'visit_date' => ['required', 'date'],
        ]);

        $remaining = $quotaService->remainingQuota($destination, $validated['visit_date']);

        return response()->json([
            'visit_date' => $validated['visit_date'],
            'daily_quota' => $destination->daily_quota,
            'remaining_quota' => $remaining,
            'status' => match (true) {
                $remaining === 0 => 'full',
                $remaining <= 15 => 'low',
                default => 'available',
            },
        ]);
    }

    public function trackAccommodationClick(Accommodation $accommodation): JsonResponse
    {
        $accommodation->increment('click_count');

        return response()->json([
            'ok' => true,
            'click_count' => $accommodation->click_count,
        ]);
    }
}
