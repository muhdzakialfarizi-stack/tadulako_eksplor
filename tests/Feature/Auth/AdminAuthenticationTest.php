<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_screen_can_be_rendered(): void
    {
        $response = $this->get(route('admin.login'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Login'),
        );
    }

    public function test_tourist_and_public_pages_do_not_expose_admin_login_link(): void
    {
        $this->get('/')->assertOk()->assertDontSee('/admin/login');
        $this->get(route('login'))->assertOk()->assertDontSee('/admin/login');
    }

    public function test_guests_visiting_admin_routes_are_redirected_to_admin_login(): void
    {
        $this->get('/admin/analytics')->assertRedirect(route('admin.login'));
        $this->get('/admin/destinations')->assertRedirect(route('admin.login'));
    }

    public function test_admin_can_authenticate_using_admin_login_with_distinct_guard(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@tadulakoeksplor.id',
            'password' => Hash::make('AdminTadulako2026!'),
            'role' => 'admin',
        ]);

        $response = $this->post(route('admin.login.store'), [
            'email' => 'admin@tadulakoeksplor.id',
            'password' => 'AdminTadulako2026!',
        ]);

        $this->assertAuthenticatedAs($admin, 'admin');
        $this->assertGuest('web');
        $response->assertRedirect(route('admin.analytics', absolute: false));

        $this->get('/admin/destinations')->assertOk();
        $this->get('/partner/dashboard')->assertOk();
    }

    public function test_participants_cannot_authenticate_via_admin_login(): void
    {
        $tourist = User::factory()->create([
            'email' => 'wisatawan@tadulakoeksplor.id',
            'password' => Hash::make('password'),
            'role' => 'tourist',
        ]);

        $partner = User::factory()->create([
            'email' => 'mitra@tadulakoeksplor.id',
            'password' => Hash::make('password'),
            'role' => 'partner',
        ]);

        $this->post(route('admin.login.store'), [
            'email' => $tourist->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        $this->post(route('admin.login.store'), [
            'email' => $partner->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest('admin');
    }

    public function test_admin_cannot_authenticate_via_participant_login(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@tadulakoeksplor.id',
            'password' => Hash::make('AdminTadulako2026!'),
            'role' => 'admin',
        ]);

        $response = $this->post(route('login.store'), [
            'email' => $admin->email,
            'password' => 'AdminTadulako2026!',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest('web');
        $this->assertGuest('admin');
    }

    public function test_admin_can_logout_from_admin_guard_without_logging_out_participant(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $tourist = User::factory()->create(['role' => 'tourist']);

        $this->actingAs($tourist, 'web');
        $this->actingAs($admin, 'admin');

        $response = $this->post(route('admin.logout'));

        $response->assertRedirect(route('admin.login'));
        $this->assertGuest('admin');
        $this->assertAuthenticatedAs($tourist, 'web');
    }
}
