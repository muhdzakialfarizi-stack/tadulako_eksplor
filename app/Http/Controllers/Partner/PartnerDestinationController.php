<?php

namespace App\Http\Controllers\Partner;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class PartnerDestinationController extends Controller
{
    public function index(Request $request): Response
    {
        $destinations = Destination::query()
            ->where('partner_id', $request->user()->id)
            ->orderByDesc('is_mountain')
            ->orderBy('name')
            ->get();

        return Inertia::render('Partner/ManageDestination', [
            'destinations' => $destinations,
        ]);
    }

    public function update(Request $request, Destination $destination): RedirectResponse
    {
        abort_unless($destination->partner_id === $request->user()->id || $request->user()->isAdmin(), 403);

        $validated = $request->validate([
            'ticket_price' => ['required', 'integer', 'min:0', 'max:5000000'],
            'daily_quota' => ['required', 'integer', 'min:1', 'max:1000'],
            'is_active' => ['required', 'boolean'],
            'mountain_status' => ['nullable', 'in:open,caution,closed'],
            'has_onsite_lodging' => ['required', 'boolean'],
            'onsite_name' => ['nullable', 'string', 'max:150'],
            'onsite_price_range' => ['nullable', 'string', 'max:120'],
            'onsite_contact' => ['nullable', 'string', 'max:80'],
            'onsite_types' => ['nullable', 'string', 'max:255'],
        ]);

        $onsiteInfo = $destination->onsite_lodging_info;
        if ($validated['has_onsite_lodging']) {
            $types = array_values(array_filter(array_map('trim', explode(',', (string) ($validated['onsite_types'] ?? 'Homestay, Camping Ground')))));
            $onsiteInfo = [
                'name' => $validated['onsite_name'] ?: "Penginapan {$destination->name}",
                'types' => $types ?: ['Homestay Pengelola'],
                'price_range' => $validated['onsite_price_range'] ?: 'Rp 150.000 – Rp 450.000 / malam',
                'facilities' => $destination->onsite_lodging_info['facilities'] ?? ['Sarapan Lokal', 'Parkir Aman', 'Kamar Mandi Dalam'],
                'contact' => $validated['onsite_contact'] ?: '+62 812-4500-7788',
            ];
        } else {
            $onsiteInfo = null;
        }

        $destination->update([
            'ticket_price' => $validated['ticket_price'],
            'daily_quota' => $validated['daily_quota'],
            'is_active' => $validated['is_active'],
            'mountain_status' => $destination->is_mountain ? ($validated['mountain_status'] ?? 'open') : null,
            'has_onsite_lodging' => $validated['has_onsite_lodging'],
            'onsite_lodging_info' => $onsiteInfo,
        ]);

        Cache::flush();

        return back()->with('toast', [
            'type' => 'success',
            'message' => "Pengaturan {$destination->name} berhasil disimpan.",
        ]);
    }
}
