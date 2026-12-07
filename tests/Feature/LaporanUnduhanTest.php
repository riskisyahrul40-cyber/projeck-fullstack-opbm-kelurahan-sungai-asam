<?php

namespace Tests\Feature;

use App\Models\Kas;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use ZipArchive;

class LaporanUnduhanTest extends TestCase
{
    use RefreshDatabase;

    public function test_exports_rt_financial_and_cash_reports_as_bordered_xlsx_with_the_correct_signatories(): void
    {
        $bulan = now()->startOfMonth();
        $lalu = $bulan->copy()->subYear();
        $rt = Rt::create(['kode_rt' => '015', 'nama_rt' => 'RT 15 Contoh']);
        $ketua = User::factory()->create(['nama' => 'Ketua Uji', 'role' => 'admin', 'rt_id' => $rt->id]);
        User::factory()->create(['nama' => 'Bendahara Uji', 'role' => 'bendahara', 'rt_id' => $rt->id]);
        foreach ([[$bulan, 140000, 21000, 30000], [$lalu, 83000, 17000, 11000]] as [$periode, $masuk, $keluar, $disetor]) {
            Kas::create(['rt_id' => $rt->id, 'tanggal' => $periode->copy()->addDay(), 'tipe' => 'MASUK', 'jumlah' => $masuk, 'keterangan' => 'Pemasukan uji']);
            Kas::create(['rt_id' => $rt->id, 'tanggal' => $periode->copy()->addDay(), 'tipe' => 'KELUAR', 'jumlah' => $keluar, 'keterangan' => 'Pengeluaran uji']);
            SetoranRt::create([
                'rt_id' => $rt->id, 'bulan' => $periode, 'status' => 'DITERIMA',
                'total_disetor' => $disetor + 1000, 'nominal_aktual' => $disetor,
            ]);
        }

        $this->actingAs($ketua);
        $query = ['bulan' => $bulan->format('Y-m')];
        $label = $bulan->locale('id')->translatedFormat('F Y');
        $pdf = $this->get(route('bendahara.laporan.exportPdf', $query))->assertOk()->assertDownload('Laporan_Keuangan_'.$label.'.pdf');
        $this->assertStringStartsWith('%PDF-', $pdf->getContent());

        $laporan = $this->get(route('bendahara.laporan.exportExcel', $query))->assertOk()->assertDownload('Laporan_Keuangan_'.$label.'.xlsx');
        $this->periksaWorkbook($laporan, ['140000', '83000', '21000', '17000', '30000', '11000', '89000', '55000']);

        $kas = $this->get(route('bendahara.laporan.kas.exportExcel', $query))->assertOk()
            ->assertDownload('Laporan_Keuangan_Kas_'.str_replace(' ', '_', $label).'.xlsx');
        $this->periksaWorkbook($kas, ['140000', '21000', '30000', '89000']);
    }

    /** @param list<string> $nominal */
    private function periksaWorkbook(TestResponse $response, array $nominal): void
    {
        $path = $response->getFile()->getPathname();
        try {
            $zip = new ZipArchive;
            $this->assertTrue($zip->open($path));
            $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
            $styles = $zip->getFromName('xl/styles.xml');
            $zip->close();

            $this->assertStringContainsString('<left style="thin">', $styles);
            $this->assertStringContainsString('<bottom style="thin">', $styles);
            $this->assertStringContainsString('Ketua Uji', $sheet);
            $this->assertStringContainsString('Bendahara Uji', $sheet);
            foreach ($nominal as $jumlah) {
                $this->assertStringContainsString('<v>'.$jumlah.'</v>', $sheet);
            }
        } finally {
            unlink($path);
        }
    }
}
