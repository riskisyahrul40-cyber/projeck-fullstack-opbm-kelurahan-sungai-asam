<?php

namespace Tests\Feature;

use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\SetoranSampah;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;
use ZipArchive;

class LaporanWargaFilterTest extends TestCase
{
    use RefreshDatabase;

    public function test_filters_only_the_signed_in_family_and_exports_the_same_period_type_and_status(): void
    {
        $rt = Rt::create(['kode_rt' => '015', 'nama_rt' => 'RT 15 Uji']);
        $keluarga = Keluarga::create(['rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Warga Uji']);
        $anggota = AnggotaKeluarga::create([
            'keluarga_id' => $keluarga->id, 'nik' => $keluarga->nik_kk, 'nama' => 'Warga Uji',
            'hubungan' => 'KEPALA_KELUARGA', 'peran' => 'KEPALA_KELUARGA',
        ]);
        $warga = User::factory()->create(['role' => 'warga', 'anggota_id' => $anggota->id, 'rt_id' => $rt->id]);
        $keluargaLain = Keluarga::create(['rt_id' => $rt->id, 'nik_kk' => '1234567890123457', 'nama_kk' => 'Warga Lain']);
        $bulan = now()->startOfMonth();
        $bulanLalu = $bulan->copy()->subMonth();
        $tagihan = [
            [$keluarga, $bulan, 'DENDA', 'LUNAS', 'Denda Pilihan', 25000],
            [$keluarga, $bulan, 'DENDA', 'DITOLAK', 'Denda Ditolak', 17000],
            [$keluarga, $bulan, 'SUMBANGAN', 'LUNAS', 'Iuran Jenis Lain', 8000],
            [$keluarga, $bulanLalu, 'DENDA', 'LUNAS', 'Denda Bulan Lalu', 50000],
            [$keluargaLain, $bulan, 'DENDA', 'LUNAS', 'Denda Keluarga Lain', 92000],
        ];
        foreach ($tagihan as [$pemilik, $tanggal, $jenis, $status, $judul, $jumlah]) {
            $pemilik->iuran()->create([
                'rt_id' => $rt->id, 'bulan' => $tanggal, 'jenis' => $jenis,
                'status' => $status, 'judul' => $judul, 'jumlah' => $jumlah,
            ]);
        }
        foreach ([[$bulan->copy()->addMonth()->subSecond(), 2.5, 'PLASTIK', 10], [$bulan->copy()->addMonth(), 4, 'KERTAS', 20]] as [$tanggal, $berat, $jenis, $poin]) {
            SetoranSampah::create([
                'rt_id' => $rt->id, 'keluarga_id' => $keluarga->id, 'penyetor_id' => $anggota->id,
                'tgl_setor' => $tanggal, 'berat_kg' => $berat, 'jenis' => $jenis, 'poin_didapat' => $poin,
            ]);
        }

        $this->actingAs($warga)->get(route('warga.laporan.index'))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('iuran_kk', 4)->has('setoran_kk', 2)->where('filters.bulan', ''));
        $query = ['bulan' => $bulan->format('Y-m'), 'jenis' => 'DENDA', 'status' => 'LUNAS', 'keluarga_id' => $keluargaLain->id];
        $this->get(route('warga.laporan.index', $query))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Warga/Laporan/Index')->where('keluarga.id', $keluarga->id)->has('iuran_kk', 1)
            ->where('iuran_kk.0.nama_lengkap', 'Denda — Denda Pilihan')->where('statistik.total_lunas_kk', 25000)
            ->where('statistik.total_belum_kk', 0)->has('setoran_kk', 1)
            ->where('statistik.total_sampah_kg', 2.5)->where('statistik.total_poin_kk', 10));

        $filename = 'laporan-warga-Warga-Uji-'.$query['bulan'];
        $pdf = $this->get(route('warga.laporan.exportPdf', $query))->assertOk()->assertDownload($filename.'.pdf');
        $this->assertStringStartsWith('%PDF-', $pdf->getContent());
        $cetak = $this->get(route('warga.laporan.cetak', $query))->assertOk();
        $this->assertStringStartsWith('inline', $cetak->headers->get('Content-Disposition'));
        $this->assertStringStartsWith('%PDF-', $cetak->getContent());

        $excel = $this->get(route('warga.laporan.exportExcel', $query))->assertOk()->assertDownload($filename.'.xlsx');
        $path = $excel->getFile()->getPathname();
        try {
            $zip = new ZipArchive;
            $this->assertTrue($zip->open($path));
            $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
            $zip->close();
            $this->assertStringContainsString('Denda Pilihan', $sheet);
            $this->assertStringContainsString('PLASTIK', $sheet);
            foreach (['Denda Ditolak', 'Iuran Jenis Lain', 'Denda Bulan Lalu', 'Denda Keluarga Lain', 'KERTAS'] as $tersembunyi) {
                $this->assertStringNotContainsString($tersembunyi, $sheet);
            }
        } finally {
            unlink($path);
        }
    }

    public function test_rejects_invalid_month_type_and_status_on_all_report_endpoints(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['index', 'exportPdf', 'exportExcel', 'cetak'] as $route) {
            $this->getJson(route('warga.laporan.'.$route, ['bulan' => '2026-15', 'jenis' => 'X', 'status' => 'X']))
                ->assertUnprocessable()->assertJsonValidationErrors(['bulan', 'jenis', 'status']);
        }
    }
}
