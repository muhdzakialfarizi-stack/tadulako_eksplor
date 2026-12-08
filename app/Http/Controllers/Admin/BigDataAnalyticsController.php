<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use App\Services\BigDataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class BigDataAnalyticsController extends Controller
{
    public function index(Request $request, BigDataService $bigDataService): Response
    {
        $dateFrom = $request->filled('date_from') ? (string) $request->string('date_from') : null;
        $dateTo = $request->filled('date_to') ? (string) $request->string('date_to') : null;
        $regency = $request->filled('regency') ? (string) $request->string('regency') : null;

        $regencies = Destination::query()->distinct()->orderBy('regency')->pluck('regency');

        return Inertia::render('Admin/BigDataAnalytics', [
            'filters' => [
                'date_from' => $dateFrom ?? '',
                'date_to' => $dateTo ?? '',
                'regency' => $regency ?? '',
            ],
            'regencies' => $regencies,
            'kpis' => $bigDataService->getSummaryKpis($dateFrom, $dateTo, $regency),
            'tab1' => Inertia::defer(fn () => $bigDataService->getTab1Charts($dateFrom, $dateTo, $regency)),
            'tab2' => Inertia::defer(fn () => $bigDataService->getTab2Charts($dateFrom, $dateTo, $regency)),
            'tab3' => Inertia::defer(fn () => $bigDataService->getTab3Charts($dateFrom, $dateTo, $regency)),
            'tab4' => Inertia::defer(fn () => $bigDataService->getTab4Charts($dateFrom, $dateTo, $regency)),
            'tab5' => Inertia::defer(fn () => $bigDataService->getTab5Charts($dateFrom, $dateTo, $regency)),
        ]);
    }

    public function refreshCache(): RedirectResponse
    {
        Cache::flush();

        return back()->with('toast', [
            'type' => 'success',
            'message' => 'Cache Big Data 20 Chart berhasil diperbarui dari database.',
        ]);
    }
}
