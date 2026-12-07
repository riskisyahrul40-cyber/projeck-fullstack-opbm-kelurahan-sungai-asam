<?php

namespace Tests\Feature;

use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;
use ZipArchive;

class SetoranPaguyubanTest extends TestCase
{
    use RefreshDatabase;

    public function test_rt_submits_private_proof_and_an_accepted_setoran_is_locked_until_paguyuban_reopens_it(): void
    {
        Storage::fake('local');
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $pengurus = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $keluarga = Keluarga::create([
            'rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Keluarga Uji',
        ]);
        $keluarga->iuran()->create([
            'rt_id' => $rt->id, 'bulan' => now()->startOfMonth(), 'jumlah' => 60000, 'status' => 'LUNAS',
        ]);
        $ajukan = route('bendahara.setorPaguyuban.store');
        $this->actingAs($pengurus)->post($ajukan, ['total_setor' => 30000])
            ->assertSessionHasErrors('bukti_setoran');
        $this->post($ajukan, [
            'total_setor' => 30000,
            'bukti_setoran' => UploadedFile::fake()->createWithContent('bukti.pdf', "%PDF-1.4\n"),
        ])->assertSessionHasNoErrors()->assertSessionHas('success');

        $setoran = SetoranRt::sole();
        $versiAwal = $setoran->versi();
        Storage::disk('local')->assertExists($setoran->bukti_setoran);
        $this->get(route('bendahara.setorPaguyuban.bukti', $setoran))->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->get(route('bendahara.setorPaguyuban.show', $setoran))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Bendahara/SetorPaguyuban/Show')->where('setoran.status', 'MENUNGGU'));

        $rtLain = Rt::create(['kode_rt' => '002', 'nama_rt' => 'RT 002']);
        $pengurusLain = User::factory()->create(['role' => 'admin', 'rt_id' => $rtLain->id]);
        $this->actingAs($pengurusLain)->get(route('bendahara.setorPaguyuban.bukti', $setoran))->assertNotFound();
        $this->get(route('admin.setoran.bukti', $setoran))->assertForbidden();

        $paguyuban = $this->paguyuban();
        $this->actingAs($paguyuban)->get(route('admin.setoran.bukti', $setoran))->assertOk();
        $this->get(route('admin.setoran.show', $setoran))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Setoran/Show')->where('setoran.versi', $versiAwal)->has('aktivitas.data', 1));
        $this->post(route('admin.setoran.terima', $setoran), ['versi' => $versiAwal, 'nominal_aktual' => 28000])
            ->assertSessionHasErrors('alasan');
        $this->post(route('admin.setoran.terima', $setoran), ['versi' => $versiAwal, 'nominal_aktual' => 28000, 'alasan' => 'Bukti menunjukkan Rp28.000'])
            ->assertSessionHasNoErrors()->assertRedirect(route('admin.setoran.show', $setoran));

        $diterima = $pengurus->notifications()->sole();
        $detail = route('bendahara.setorPaguyuban.show', $setoran);
        $this->actingAs($pengurus)->getJson(route('bendahara.notifikasi.index'))->assertJsonPath('belum_dibaca', 1)
            ->assertJsonPath('notifikasi.0.judul', 'Setoran dikonfirmasi')->assertJsonPath('tindak_lanjut.setoran', 0);
        $this->post(route('bendahara.notifikasi.buka', $diterima->id))->assertRedirect($detail);
        $this->get($detail)->assertInertia(fn (AssertableInertia $page) => $page
            ->where('setoran.nominal_aktual', 28000)->has('setoran.waktu_konfirmasi'));
        $this->actingAs($pengurusLain)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 0)->assertJsonPath('tindak_lanjut.setoran', 0);
        $this->actingAs($pengurus)->post($ajukan, ['total_setor' => 20000])
            ->assertSessionHasErrors('total_setor');
        $this->assertDatabaseHas('setoran_rt', ['id' => $setoran->id, 'status' => 'DITERIMA', 'total_disetor' => 30000, 'nominal_aktual' => 28000, 'selisih' => -2000]);

        $this->actingAs($paguyuban)->get(route('admin.rt.show', $rt))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Rt/Show')->where('rt.riwayat_setoran.0.nominal_diterima', 28000));
        $this->actingAs($paguyuban)->post(route('admin.setoran.koreksi', $setoran), ['versi' => $versiAwal, 'nominal_aktual' => 29000, 'alasan' => 'Rekonsiliasi'])
            ->assertSessionHasErrors('status');
        $setoran->refresh();
        $this->post(route('admin.setoran.koreksi', $setoran), ['versi' => $setoran->versi(), 'nominal_aktual' => 29000, 'alasan' => 'Rekonsiliasi'])
            ->assertSessionHasNoErrors();
        $this->delete(route('admin.rt.destroy', $rt))->assertSessionHas('error');
        $this->assertDatabaseHas('rt', ['id' => $rt->id]);
        $koreksi = DB::table('aktivitas_setoran_rt')->where('setoran_rt_id', $setoran->id)->where('aksi', 'KOREKSI')->sole();
        $this->assertSame($paguyuban->id, $koreksi->pengguna_id);
        $this->assertSame('28000.00', json_decode($koreksi->sebelum, true)['nominal_aktual']);
        $this->assertSame('29000.00', json_decode($koreksi->sesudah, true)['nominal_aktual']);

        $this->post(route('admin.setoran.batal', $setoran), ['versi' => $setoran->refresh()->versi(), 'alasan' => 'Bukti perlu diperiksa kembali'])
            ->assertSessionHasNoErrors();
        $this->post(route('admin.setoran.tolak', $setoran), ['versi' => $setoran->refresh()->versi(), 'alasan' => 'Bukti perlu diganti'])
            ->assertSessionHasNoErrors();
        $ditolak = $pengurus->notifications()->where('data->judul', 'Setoran perlu diperbaiki')->sole();
        $this->actingAs($pengurus)->post(route('bendahara.notifikasi.buka', $ditolak->id))->assertRedirect($detail);
        $this->getJson(route('bendahara.notifikasi.index'))->assertJsonPath('tindak_lanjut.setoran', 1);
        $this->post($ajukan, ['total_setor' => 20000])->assertSessionHasErrors('bukti_setoran');
        $bulanSetoran = $setoran->bulan->toDateString();
        $this->travelTo(now()->addMonthNoOverflow()->startOfMonth());
        $ulang = route('bendahara.setorPaguyuban.ajukanUlang', $setoran);
        $versiDitolak = $setoran->refresh()->versi();
        $this->actingAs($pengurusLain)->post($ulang, ['total_setor' => 20000, 'versi' => $versiDitolak])->assertNotFound();
        $this->actingAs($pengurus)->post($ulang, [
            'total_setor' => 20000, 'versi' => $versiDitolak,
            'bukti_setoran' => UploadedFile::fake()->createWithContent('pengganti.pdf', "%PDF-1.4\n"),
        ])->assertSessionHasNoErrors()->assertRedirect($detail);
        $this->post($ulang, ['total_setor' => 20000, 'versi' => $versiDitolak])->assertSessionHasErrors('status');
        $this->getJson(route('bendahara.notifikasi.index'))->assertJsonPath('tindak_lanjut.setoran', 0);
        $this->assertSame('MENUNGGU', $setoran->refresh()->status);
        $this->assertSame($bulanSetoran, $setoran->bulan->toDateString());
        $this->assertNull($setoran->catatan_paguyuban);
        $this->assertDatabaseCount('aktivitas_setoran_rt', 6);
        $this->assertDatabaseCount('setoran_rt', 1);
    }

    public function test_dashboard_and_filtered_downloads_use_actual_setoran_and_include_businesses_in_targets(): void
    {
        $bulan = now()->startOfMonth();
        foreach (['DITERIMA', 'MENUNGGU', 'DITOLAK', 'BELUM_SETOR'] as $index => $status) {
            $rt = Rt::create(['kode_rt' => '00'.($index + 1), 'nama_rt' => "RT Uji {$status}", 'iuran_kk' => 20000]);
            if ($status === 'DITERIMA') {
                $rtDiterima = $rt;
                Keluarga::create([
                    'rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Usaha Contoh',
                    'tipe_keluarga' => 'PELAKU_USAHA', 'status' => 'AKTIF',
                ]);
            }
            if ($status !== 'BELUM_SETOR') {
                SetoranRt::create([
                    'rt_id' => $rt->id, 'bulan' => $bulan, 'status' => $status, 'total_disetor' => 25000,
                    'nominal_aktual' => $status === 'DITERIMA' ? 18000 : null, 'tgl_setor' => $bulan->copy()->addHour(),
                ]);
            }
        }

        $this->actingAs($this->paguyuban())->get(route('admin.dashboard'))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Dashboard')->where('statistik.kas_bulan_ini', 18000)
            ->where('status_setoran.0.target', 20000)->where('status_setoran.0.total_usaha', 1)
            ->where('status_setoran.1.status', 'MENUNGGU')->where('status_setoran.2.status', 'DITOLAK')
            ->where('status_setoran.3.status', 'BELUM_SETOR'));

        $filter = ['bulan' => $bulan->format('Y-m'), 'status' => 'DITERIMA', 'rt_id' => $rtDiterima->id];
        $namaFile = 'Laporan_Global_Paguyuban_'.$filter['bulan'];
        $this->get(route('admin.laporan.index', $filter))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Laporan/Index')->where('summary.total_setoran', 18000)
            ->where('summary.total_rt', 1)->has('summary.rts', 1)->where('summary.rts.0.selisih', -7000));

        $pdf = $this->get(route('admin.laporan.exportPdf', $filter))->assertOk()->assertDownload($namaFile.'.pdf');
        $this->assertStringStartsWith('%PDF-', $pdf->getContent());

        $excel = $this->get(route('admin.laporan.exportExcel', $filter))->assertOk()->assertDownload($namaFile.'.xlsx');
        $path = $excel->getFile()->getPathname();
        try {
            $zip = new ZipArchive;
            $this->assertTrue($zip->open($path));
            $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
            $styles = $zip->getFromName('xl/styles.xml');
            $this->assertSame(file_get_contents(public_path('images/logo-jambi.png')), $zip->getFromName('xl/media/logo-jambi.png'));
            $this->assertStringContainsString('../drawings/drawing1.xml', $zip->getFromName('xl/worksheets/_rels/sheet1.xml.rels'));
            $this->assertStringContainsString('r:embed="rId1"', $zip->getFromName('xl/drawings/drawing1.xml'));
            $zip->close();
            $this->assertStringContainsString('<left style="thin">', $styles);
            $this->assertStringContainsString('<bottom style="thin">', $styles);
            $this->assertStringContainsString('Administrator Paguyuban', $sheet);
            $this->assertStringContainsString('RT Uji DITERIMA', $sheet);
            $this->assertStringContainsString('<v>18000</v>', $sheet);
            $this->assertStringContainsString('<v>-7000</v>', $sheet);
            $this->assertStringNotContainsString('RT Uji MENUNGGU', $sheet);
        } finally {
            unlink($path);
        }
    }

    private function paguyuban(): User
    {
        if (DB::getDriverName() === 'sqlite') {
            // The historical SQLite users migration has no Paguyuban enum value.
            return User::factory()->create(['role' => 'admin'])->forceFill(['role' => 'paguyuban']);
        }

        return User::factory()->create(['role' => 'paguyuban']);
    }
}
