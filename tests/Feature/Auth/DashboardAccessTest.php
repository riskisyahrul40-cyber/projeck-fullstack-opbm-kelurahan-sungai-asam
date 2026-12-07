<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_from_each_dashboard(): void
    {
        foreach (['warga.dashboard', 'bendahara.dashboard', 'admin.dashboard'] as $name) {
            $this->get(route($name))->assertRedirect('/login');
        }
    }

    public function test_residents_cannot_access_pengurus_dashboards(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('bendahara.dashboard'))->assertForbidden();
        $this->get(route('admin.dashboard'))->assertForbidden();
    }

    public function test_rt_admins_cannot_access_the_paguyuban_dashboard(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->get(route('admin.dashboard'))
            ->assertForbidden();
    }
}
