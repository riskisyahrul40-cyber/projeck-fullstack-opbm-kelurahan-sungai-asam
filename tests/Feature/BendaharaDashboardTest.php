<?php

namespace Tests\Feature;

use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class BendaharaDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_labels_businesses_with_unpaid_dues_as_pelaku_usaha(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $admin = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $usaha = Keluarga::create([
            'rt_id' => $rt->id,
            'nik_kk' => '1234567890123456',
            'nama_kk' => 'Usaha Uji',
            'tipe_keluarga' => 'PELAKU_USAHA',
            'status' => 'AKTIF',
        ]);
        $usaha->iuran()->create([
            'rt_id' => $rt->id,
            'bulan' => now()->startOfMonth(),
            'jumlah' => 20000,
            'status' => 'BELUM',
        ]);

        $response = $this->actingAs($admin)->get(route('bendahara.dashboard'));

        $response->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Bendahara/Dashboard')
            ->has('tagihan_belum_lunas', 1)
            ->where('tagihan_belum_lunas.0.id', $usaha->id)
            ->where('tagihan_belum_lunas.0.tipe', 'Pelaku Usaha'));
    }

    public function test_the_six_month_chart_includes_february_when_opened_on_march_31(): void
    {
        $this->travelTo(now()->setDate(2026, 3, 31)->setTime(12, 0));
        $rt = Rt::create(['kode_rt' => '15', 'nama_rt' => 'RT 15']);
        $admin = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $keluarga = Keluarga::create([
            'rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Keluarga Uji',
        ]);
        $keluarga->iuran()->create([
            'rt_id' => $rt->id, 'bulan' => '2026-02-01', 'jumlah' => 20000, 'status' => 'LUNAS',
        ]);

        $this->actingAs($admin)->get(route('bendahara.dashboard'))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('grafik_iuran', 6)
                ->where('grafik_iuran.4.total', 20000)->where('grafik_iuran.5.total', 0));
    }
}
