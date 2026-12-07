<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class PengurusRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_open_the_create_pengurus_page(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->get(route('bendahara.pengurus.create'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Bendahara/Pengurus/Create'));
    }

    public function test_bendahara_cannot_open_the_create_pengurus_page(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'bendahara']))
            ->get(route('bendahara.pengurus.create'))
            ->assertForbidden();
    }

    public function test_admin_can_open_pengurus_details_by_uuid(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $pengurus = User::factory()->create(['role' => 'bendahara']);

        $this->actingAs($admin)->get(route('bendahara.pengurus.show', $pengurus))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Bendahara/Pengurus/Show'));
    }
}
