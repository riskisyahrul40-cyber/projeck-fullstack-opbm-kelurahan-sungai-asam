<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Iuran;
use App\Models\SetoranSampah;
use App\Models\Pengaturan;
use Barryvdh\DomPDF\Facade\Pdf;
use OpenSpout\Writer\XLSX\Writer;
use OpenSpout\Common\Entity\Row;

class LaporanController extends Controller
{
    /**
     * ═══════════════════════════════════════════════════════
     *  INDEX — Halaman Laporan Warga
     * ═══════════════════════════════════════════════════════
     */
    public function index()
    {
        $user = auth()->user();
        $keluarga = $user->keluarga;

        if (!$keluarga) {
            return Inertia::render('Warga/Laporan/Index', [
                'keluarga' => null,
                'iuran_kk' => [],
                'setoran_kk' => [],
                'statistik' => [
                    'total_poin_kk' => 0,
                    'total_sampah_kg' => 0,
                    'total_lunas_kk' => 0,
                    'total_belum_kk' => 0,
                ],
            ]);
        }

        $data = $this->buildData($keluarga);

        return Inertia::render('Warga/Laporan/Index', $data);
    }

    /**
     * ═══════════════════════════════════════════════════════
     *  EXPORT PDF (download)
     * ═══════════════════════════════════════════════════════
     */
    public function exportPdf()
    {
        $user = auth()->user();
        $keluarga = $user->keluarga;

        if (!$keluarga) {
            abort(404, 'Data keluarga belum tersedia');
        }

        $data = $this->buildData($keluarga);
        $data['pengaturan'] = Pengaturan::current();

        $pdf = Pdf::loadView('laporan.warga', $data);
        $pdf->setPaper('A4', 'portrait');

        $filename = 'laporan-warga-' . str_replace(' ', '-', $keluarga->nama_kk) . '-' . now()->format('Y-m') . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * ═══════════════════════════════════════════════════════
     *  CETAK (preview PDF di tab baru)
     * ═══════════════════════════════════════════════════════
     */
    public function cetak()
    {
        $user = auth()->user();
        $keluarga = $user->keluarga;

        if (!$keluarga) {
            abort(404, 'Data keluarga belum tersedia');
        }

        $data = $this->buildData($keluarga);
        $data['pengaturan'] = Pengaturan::current();

        $pdf = Pdf::loadView('laporan.warga', $data);
        $pdf->setPaper('A4', 'portrait');

        return $pdf->stream('laporan-warga-' . str_replace(' ', '-', $keluarga->nama_kk) . '-' . now()->format('Y-m') . '.pdf');
    }

    /**
     * ═══════════════════════════════════════════════════════
     *  EXPORT EXCEL (download .xlsx)
     * ═══════════════════════════════════════════════════════
     */
    public function exportExcel()
    {
        $user = auth()->user();
        $keluarga = $user->keluarga;

        if (!$keluarga) {
            abort(404, 'Data keluarga belum tersedia');
        }

        $data = $this->buildData($keluarga);
        $pengaturan = Pengaturan::current();

        $filename = 'laporan-warga-' . str_replace(' ', '-', $keluarga->nama_kk) . '-' . now()->format('Y-m') . '.xlsx';
        $tempFile = tempnam(sys_get_temp_dir(), 'laporan') . '.xlsx';

        $writer = new Writer();
        $writer->openToFile($tempFile);

        // ─── HEADER ───
        $writer->addRow(Row::fromValues(['LAPORAN WARGA OPBM']));
        $writer->addRow(Row::fromValues(['Wilayah', $pengaturan->wilayah() ?? '-']));
        $writer->addRow(Row::fromValues(['Kepala Keluarga', $keluarga->nama_kk]));
        $writer->addRow(Row::fromValues(['NIK KK', $keluarga->nik_kk]));
        $writer->addRow(Row::fromValues(['Alamat', $keluarga->alamatLengkap()]));
        $writer->addRow(Row::fromValues(['Tipe Keluarga', $keluarga->tipe_keluarga === 'RUMAH_KOS' ? 'Rumah Kos' : 'Keluarga']));
        $writer->addRow(Row::fromValues(['Dicetak', now()->format('d/m/Y H:i')]));
        $writer->addRow(Row::fromValues([]));

        // ─── RINGKASAN ───
        $writer->addRow(Row::fromValues(['RINGKASAN']));
        $writer->addRow(Row::fromValues(['Total Dibayar (Rp)', $data['statistik']['total_lunas_kk']]));
        $writer->addRow(Row::fromValues(['Belum Dibayar (Rp)', $data['statistik']['total_belum_kk']]));
        $writer->addRow(Row::fromValues(['Sampah Disetor (kg)', $data['statistik']['total_sampah_kg']]));
        $writer->addRow(Row::fromValues(['Total Poin', $data['statistik']['total_poin_kk']]));
        $writer->addRow(Row::fromValues([]));

        // ─── RIWAYAT IURAN ───
        $writer->addRow(Row::fromValues(['RIWAYAT PEMBAYARAN IURAN']));
        $writer->addRow(Row::fromValues(['No', 'Bulan', 'Jenis', 'Jumlah (Rp)', 'Metode', 'Status', 'Tgl Bayar']));
        foreach ($data['iuran_kk'] as $i => $iuran) {
            $writer->addRow(Row::fromValues([
                $i + 1,
                $iuran['bulan_label'],
                $iuran['nama_lengkap'],
                $iuran['jumlah'],
                $iuran['metode'] ?? '-',
                $iuran['status'],
                $iuran['tgl_bayar'] ?? '-',
            ]));
        }
        $writer->addRow(Row::fromValues([]));

        // ─── RIWAYAT SETORAN SAMPAH ───
        $writer->addRow(Row::fromValues(['RIWAYAT SETORAN SAMPAH']));
        $writer->addRow(Row::fromValues(['No', 'Tanggal', 'Penyetor', 'Jenis', 'Berat (kg)', 'Poin']));
        foreach ($data['setoran_kk'] as $i => $s) {
            $writer->addRow(Row::fromValues([
                $i + 1,
                $s['tgl_setor'],
                $s['nama_penyetor'],
                $s['jenis'],
                $s['berat_kg'],
                $s['poin'],
            ]));
        }
        
        $writer->addRow(Row::fromValues([]));
        $writer->addRow(Row::fromValues([]));

        // ⭐ PENJELASAN KODE SESUAI PERMINTAAN ⭐
        $writer->addRow(Row::fromValues(['INFORMASI KODE SISTEM OPBM']));
        $writer->addRow(Row::fromValues(['Sistem OPBM menggunakan kodefikasi untuk membedakan tingkatan pengguna:']));
        $writer->addRow(Row::fromValues(['Kode A', 'Warga (Tingkat paling bawah / pengguna layanan)']));
        $writer->addRow(Row::fromValues(['Kode B', 'RT / Bendahara (Pengelola tingkat kawasan RT)']));
        $writer->addRow(Row::fromValues(['Kode C', 'Paguyuban (Pengelola tingkat pusat / kecamatan)']));

        $writer->close();

        return response()->download($tempFile, $filename)->deleteFileAfterSend(true);
    }

    /**
     * ═══════════════════════════════════════════════════════
     *  HELPER — Bangun data laporan (dipakai index/pdf/excel/cetak)
     * ═══════════════════════════════════════════════════════
     */
    private function buildData($keluarga): array
    {
        // Riwayat Iuran KK
        $iuranKK = Iuran::where('keluarga_id', $keluarga->id)
            ->orderByDesc('bulan')
            ->orderByDesc('created_at')
            ->limit(30)
            ->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'nama_lengkap' => $i->namaLengkap(),
                'icon_jenis' => $i->iconJenis(),
                'bulan_label' => $i->bulan->translatedFormat('F Y'),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'metode' => $i->metode,
                'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y'),
            ])
            ->values();

        // Riwayat Setoran Sampah KK
        $setoranKK = SetoranSampah::where('keluarga_id', $keluarga->id)
            ->with('penyetor')
            ->orderByDesc('tgl_setor')
            ->limit(30)
            ->get()
            ->map(fn ($s) => [
                'id' => $s->id,
                'nama_penyetor' => $s->penyetor?->nama ?? '-',
                'jenis' => $s->jenis,
                'berat_kg' => (float) $s->berat_kg,
                'poin' => (int) $s->poin_didapat,
                'tgl_setor' => $s->tgl_setor?->format('d/m/Y'),
            ])
            ->values();

        // Statistik
        $totalPoinKK = SetoranSampah::where('keluarga_id', $keluarga->id)->sum('poin_didapat');
        $totalSampahKK = SetoranSampah::where('keluarga_id', $keluarga->id)->sum('berat_kg');
        $totalLunasKK = Iuran::where('keluarga_id', $keluarga->id)->where('status', 'LUNAS')->sum('jumlah');
        $totalBelumKK = Iuran::where('keluarga_id', $keluarga->id)->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI'])->sum('jumlah');

        return [
            'keluarga' => [
                'id' => $keluarga->id,
                'nik_kk' => $keluarga->nik_kk,
                'nama_kk' => $keluarga->nama_kk,
                'tipe_keluarga' => $keluarga->tipe_keluarga,
                'alamat_lengkap' => $keluarga->alamatLengkap(),
            ],
            'iuran_kk' => $iuranKK,
            'setoran_kk' => $setoranKK,
            'statistik' => [
                'total_poin_kk' => (int) $totalPoinKK,
                'total_sampah_kg' => round((float) $totalSampahKK, 1),
                'total_lunas_kk' => (float) $totalLunasKK,
                'total_belum_kk' => (float) $totalBelumKK,
            ],
        ];
    }
}