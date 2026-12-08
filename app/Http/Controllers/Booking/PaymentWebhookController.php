<?php

namespace App\Http\Controllers\Booking;

use App\Http\Controllers\Controller;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function handle(Request $request, MidtransService $midtransService): JsonResponse
    {
        $result = $midtransService->handleWebhook($request->all());

        return response()->json($result, $result['ok'] ? 200 : 400);
    }
}
