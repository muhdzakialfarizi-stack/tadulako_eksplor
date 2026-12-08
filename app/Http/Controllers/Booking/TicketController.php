<?php

namespace App\Http\Controllers\Booking;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\QrCodeService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    public function show(Request $request, Booking $booking, QrCodeService $qrCodeService): Response
    {
        $user = $request->user();
        abort_unless(
            $booking->user_id === $user->id || $user->isAdmin() || ($user->isPartner() && $booking->destination?->partner_id === $user->id),
            403
        );

        $booking->load(['destination', 'user']);

        return Inertia::render('Bookings/ETicket', [
            'booking' => $booking,
            'qrDataUri' => $qrCodeService->generateDataUri($booking->booking_code, 240),
        ]);
    }

    public function downloadPdf(Request $request, Booking $booking, QrCodeService $qrCodeService): HttpResponse
    {
        $user = $request->user();
        abort_unless(
            $booking->user_id === $user->id || $user->isAdmin(),
            403
        );

        abort_if($booking->payment_status !== 'paid', 403, 'E-Ticket hanya tersedia setelah pembayaran lunas.');

        $booking->load(['destination', 'user']);
        $qrDataUri = $qrCodeService->generateDataUri($booking->booking_code, 220);

        $pdf = Pdf::loadView('pdf.eticket', [
            'booking' => $booking,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("ETicket-{$booking->booking_code}.pdf");
    }
}
