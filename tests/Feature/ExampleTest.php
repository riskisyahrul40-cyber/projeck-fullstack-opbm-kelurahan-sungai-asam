<?php

namespace Tests\Feature;

use App\Models\Rt;
use App\Models\User;
use App\Services\JadwalRt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Landing')
            ->has('statistik.total_kk')
            ->has('statistik.total_warga')
            ->missing('statistik.total_kg_sampah')
            ->missing('statistik.total_poin')
            ->has('jadwal', 0));
    }

    public function test_landing_shows_the_public_rt_schedule_after_the_rt_updates_it(): void
    {
        $rt = Rt::create(['kode_rt' => '15', 'nama_rt' => 'RT 15']);
        $rtLain = Rt::create(['kode_rt' => '16', 'nama_rt' => 'RT 16']);
        $admin = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $adminLain = User::factory()->create(['role' => 'admin', 'rt_id' => $rtLain->id]);
        $default = app(JadwalRt::class)->baca($rt->id);
        $jadwal = $default;
        $jadwal[0]['mulai'] = '08:15';
        $jadwal[1]['aktif'] = false;
        $jadwalLain = $default;
        $jadwalLain[0]['mulai'] = '09:00';

        $this->actingAs($admin)->put(route('bendahara.operasional.jadwal'), ['hari' => $jadwal])->assertSessionHas('success');
        $this->actingAs($adminLain)->put(route('bendahara.operasional.jadwal'), ['hari' => $jadwalLain])->assertSessionHas('success');
        $this->app['auth']->forgetGuards();
        $this->get(route('landing'))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('auth.user', null)->has('jadwal', 7)
            ->where('jadwal.0.hari', 'Senin')->where('jadwal.0.jam', '08:15–10:00')
            ->where('jadwal.1.hari', 'Selasa')->where('jadwal.1.jam', null));
    }

    public function test_help_shows_the_secretariat_address_without_exposing_its_phone(): void
    {
        Rt::create([
            'kode_rt' => '15', 'nama_rt' => 'RT 15', 'no_hp' => '080000000015', 'alamat_sekretariat' => 'Sekretariat RT 15',
        ]);
        $this->get(route('help'))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Help')->where('pengaturan.wilayah', 'RT 15')
            ->where('whatsapp_pendaftaran', config('opbm.whatsapp_pendaftaran_rt15'))
            ->where('pengaturan.alamat_sekretariat', 'Sekretariat RT 15')
            ->missing('pengaturan.telepon_sekretariat')->missing('pengaturan.no_hp'));
    }
}
