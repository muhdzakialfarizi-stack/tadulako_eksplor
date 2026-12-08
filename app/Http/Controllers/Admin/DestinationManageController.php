<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class DestinationManageController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $regency = (string) $request->string('regency');
        $onlyMountain = $request->boolean('mountain');

        $destinations = Destination::query()
            ->with('partner:id,name,email')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('external_code', 'like', "%{$search}%"))
            ->when($regency !== '', fn ($q) => $q->where('regency', $regency))
            ->when($onlyMountain, fn ($q) => $q->where('is_mountain', true))
            ->orderByDesc('is_mountain')
            ->orderBy('id')
            ->paginate(20)
            ->withQueryString();

        $partners = User::query()->where('role', 'partner')->select(['id', 'name', 'email'])->get();
        $regencies = Destination::query()->distinct()->orderBy('regency')->pluck('regency');

        $commissionSummary = Booking::query()
            ->where('payment_status', 'paid')
            ->selectRaw('COALESCE(SUM(total_amount), 0) as gross_revenue')
            ->selectRaw('COALESCE(SUM(platform_commission), 0) as platform_commission')
            ->selectRaw('COALESCE(SUM(partner_net_amount), 0) as partner_net')
            ->first();

        return Inertia::render('Admin/Destinations', [
            'destinations' => $destinations,
            'partners' => $partners,
            'regencies' => $regencies,
            'filters' => [
                'search' => $search,
                'regency' => $regency,
                'mountain' => $onlyMountain,
            ],
            'commissionSummary' => [
                'gross_revenue' => (int) ($commissionSummary->gross_revenue ?? 0),
                'platform_commission' => (int) ($commissionSummary->platform_commission ?? 0),
                'partner_net' => (int) ($commissionSummary->partner_net ?? 0),
            ],
        ]);
    }

    public function update(Request $request, Destination $destination): RedirectResponse
    {
        $validated = $request->validate([
            'partner_id' => ['nullable', 'exists:users,id'],
            'ticket_price' => ['required', 'integer', 'min:0', 'max:5000000'],
            'daily_quota' => ['required', 'integer', 'min:1', 'max:2000'],
            'is_active' => ['required', 'boolean'],
            'mountain_status' => ['nullable', 'in:open,caution,closed'],
        ]);

        $destination->update([
            'partner_id' => $validated['partner_id'] ?? null,
            'ticket_price' => $validated['ticket_price'],
            'daily_quota' => $validated['daily_quota'],
            'is_active' => $validated['is_active'],
            'mountain_status' => $destination->is_mountain ? ($validated['mountain_status'] ?? 'open') : null,
        ]);

        Cache::flush();

        return back()->with('toast', [
            'type' => 'success',
            'message' => "Data destinasi {$destination->name} diperbarui.",
        ]);
    }
}
