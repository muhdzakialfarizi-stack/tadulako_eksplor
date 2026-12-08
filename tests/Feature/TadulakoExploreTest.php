<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Destination;
use App\Models\User;
use App\Services\BigDataService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TadulakoExploreTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_pages_and_285_destinations_load_properly(): void
    {
        $this->assertEquals(285, Destination::count());
        $this->assertEquals(7, Destination::where('is_mountain', true)->count());

        $this->get('/')->assertStatus(200);
        $this->get('/destinations')->assertStatus(200);

        $firstDest = Destination::firstOrFail();
        $this->get("/destinations/{$firstDest->slug}")->assertStatus(200);
    }

    public function test_end_to_end_booking_midtrans_eticket_and_partner_checkin(): void
    {
        $tourist = User::where('email', 'wisatawan@tadulakoeksplor.id')->firstOrFail();
        $partner = User::where('email', 'mitra@tadulakoeksplor.id')->firstOrFail();
        $destination = Destination::where('partner_id', $partner->id)
            ->where('is_mountain', false)
            ->firstOrFail();

        $today = now()->toDateString();

        // 1. Create booking for today
        $response = $this->actingAs($tourist)->post('/bookings', [
            'destination_id' => $destination->id,
            'visit_date' => $today,
            'quantity' => 2,
        ]);

        $booking = Booking::where('user_id', $tourist->id)
            ->where('destination_id', $destination->id)
            ->latest('id')
            ->firstOrFail();

        $response->assertRedirect(route('bookings.checkout', $booking));
        $this->assertEquals('pending', $booking->payment_status);

        $expectedTotal = $destination->ticket_price * 2;
        $expectedCommission = (int) round($expectedTotal * 0.05);
        $this->assertEquals($expectedTotal, $booking->total_amount);
        $this->assertEquals($expectedCommission, $booking->platform_commission);
        $this->assertEquals($expectedTotal - $expectedCommission, $booking->partner_net_amount);

        // 2. Simulate Midtrans sandbox payment
        $this->actingAs($tourist)
            ->post(route('bookings.simulate', $booking), ['payment_method' => 'qris'])
            ->assertRedirect(route('bookings.eticket', $booking));

        $booking->refresh();
        $this->assertEquals('paid', $booking->payment_status);

        // 3. E-Ticket page & PDF export
        $this->actingAs($tourist)
            ->get(route('bookings.eticket', $booking))
            ->assertStatus(200);

        $pdfResponse = $this->actingAs($tourist)
            ->get(route('bookings.eticket.pdf', $booking));
        $pdfResponse->assertStatus(200);
        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));

        // 4. Partner QR Check-In
        $this->actingAs($partner)
            ->postJson('/partner/scanner/verify', ['booking_code' => $booking->booking_code])
            ->assertStatus(200)
            ->assertJson(['ok' => true, 'reason' => 'checked_in']);

        $booking->refresh();
        $this->assertEquals('checked_in', $booking->booking_status);

        // 5. Duplicate scan rejected
        $this->actingAs($partner)
            ->postJson('/partner/scanner/verify', ['booking_code' => $booking->booking_code])
            ->assertStatus(422)
            ->assertJson(['ok' => false, 'reason' => 'already_checked_in']);
    }

    public function test_quota_limit_100_and_mountain_simaksi_constraints(): void
    {
        $tourist = User::where('email', 'wisatawan@tadulakoeksplor.id')->firstOrFail();

        // Closed mountain (Gunung Dako) cannot be booked
        $closedMountain = Destination::where('is_mountain', true)
            ->where('mountain_status', 'closed')
            ->firstOrFail();

        $this->actingAs($tourist)->post('/bookings', [
            'destination_id' => $closedMountain->id,
            'visit_date' => now()->addDays(5)->toDateString(),
            'quantity' => 1,
            'simaksi_agreed' => true,
            'emergency_contact' => '08123456789',
        ]);
        $this->assertDatabaseMissing('bookings', [
            'user_id' => $tourist->id,
            'destination_id' => $closedMountain->id,
            'payment_status' => 'pending',
        ]);

        // Open mountain without SIMAKSI cannot be booked
        $openMountain = Destination::where('is_mountain', true)
            ->where('mountain_status', 'open')
            ->firstOrFail();

        $this->actingAs($tourist)->post('/bookings', [
            'destination_id' => $openMountain->id,
            'visit_date' => now()->addDays(6)->toDateString(),
            'quantity' => 1,
            'simaksi_agreed' => false,
            'emergency_contact' => '08123456789',
        ]);
        $this->assertDatabaseMissing('bookings', [
            'user_id' => $tourist->id,
            'destination_id' => $openMountain->id,
            'visit_date' => now()->addDays(6)->toDateString(),
        ]);

        // Quota 101st ticket rejected
        $regularDest = Destination::where('is_mountain', false)->firstOrFail();
        $targetDate = now()->addDays(20)->toDateString();

        // Pre-fill 99 paid tickets on $targetDate
        Booking::create([
            'booking_code' => 'TDL-TEST-QUOTA99',
            'user_id' => $tourist->id,
            'destination_id' => $regularDest->id,
            'visit_date' => $targetDate,
            'quantity' => 99,
            'unit_price' => $regularDest->ticket_price,
            'total_amount' => $regularDest->ticket_price * 99,
            'platform_commission' => (int) round($regularDest->ticket_price * 99 * 0.05),
            'partner_net_amount' => (int) ($regularDest->ticket_price * 99 * 0.95),
            'payment_status' => 'paid',
            'booking_status' => 'active',
        ]);

        // Trying to book 2 tickets (99 + 2 = 101) should be blocked
        $this->actingAs($tourist)->post('/bookings', [
            'destination_id' => $regularDest->id,
            'visit_date' => $targetDate,
            'quantity' => 2,
        ]);

        $this->assertEquals(1, Booking::where('destination_id', $regularDest->id)->whereDate('visit_date', $targetDate)->count());
    }

    public function test_h_minus_3_cancel_and_reschedule_policy(): void
    {
        $tourist = User::where('email', 'wisatawan@tadulakoeksplor.id')->firstOrFail();
        $dest = Destination::where('is_mountain', false)->firstOrFail();

        // Booking at H-2 (less than 72 hours) -> Cancel & Reschedule rejected
        $h2Booking = Booking::create([
            'booking_code' => 'TDL-TEST-H2',
            'user_id' => $tourist->id,
            'destination_id' => $dest->id,
            'visit_date' => now()->addDays(2)->toDateString(),
            'quantity' => 1,
            'unit_price' => $dest->ticket_price,
            'total_amount' => $dest->ticket_price,
            'platform_commission' => (int) round($dest->ticket_price * 0.05),
            'partner_net_amount' => (int) ($dest->ticket_price * 0.95),
            'payment_status' => 'paid',
            'booking_status' => 'active',
        ]);

        $this->actingAs($tourist)->post("/bookings/{$h2Booking->booking_code}/cancel", [
            'cancel_reason' => 'Uji H-2',
        ]);
        $this->assertEquals('active', $h2Booking->fresh()->booking_status);

        // Booking at H-5 (>= 72 hours) -> Reschedule & Cancel allowed
        $h5Booking = Booking::create([
            'booking_code' => 'TDL-TEST-H5',
            'user_id' => $tourist->id,
            'destination_id' => $dest->id,
            'visit_date' => now()->addDays(5)->toDateString(),
            'quantity' => 1,
            'unit_price' => $dest->ticket_price,
            'total_amount' => $dest->ticket_price,
            'platform_commission' => (int) round($dest->ticket_price * 0.05),
            'partner_net_amount' => (int) ($dest->ticket_price * 0.95),
            'payment_status' => 'paid',
            'booking_status' => 'active',
        ]);

        $newVisitDate = now()->addDays(8)->toDateString();
        $this->actingAs($tourist)->post("/bookings/{$h5Booking->booking_code}/reschedule", [
            'new_visit_date' => $newVisitDate,
        ]);
        $this->assertEquals('rescheduled', $h5Booking->fresh()->booking_status);

        $this->actingAs($tourist)->post("/bookings/{$h5Booking->booking_code}/cancel", [
            'cancel_reason' => 'Perubahan jadwal',
        ]);
        $this->assertEquals('cancelled', $h5Booking->fresh()->booking_status);
    }

    public function test_big_data_service_produces_all_20_charts_and_rbac_protects_admin(): void
    {
        $tourist = User::where('email', 'wisatawan@tadulakoeksplor.id')->firstOrFail();
        $admin = User::where('email', 'admin@tadulakoeksplor.id')->firstOrFail();

        $this->actingAs($tourist)->get('/admin/analytics')->assertRedirect();
        $this->actingAs($admin)->get('/admin/analytics')->assertStatus(200);

        $bigData = app(BigDataService::class);
        $tab1 = $bigData->getTab1Charts(null, null, null);
        $tab2 = $bigData->getTab2Charts(null, null, null);
        $tab3 = $bigData->getTab3Charts(null, null, null);
        $tab4 = $bigData->getTab4Charts(null, null, null);
        $tab5 = $bigData->getTab5Charts(null, null, null);

        $allCharts = array_merge($tab1, $tab2, $tab3, $tab4, $tab5);
        $this->assertCount(20, $allCharts);

        for ($i = 1; $i <= 20; $i++) {
            $this->assertArrayHasKey("chart{$i}", $allCharts);
            $this->assertNotEmpty($allCharts["chart{$i}"], "Chart #{$i} should have seeded data");
        }
    }
}
