<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use App\Models\Keluarga;
use App\Models\Pengaturan;
use App\Models\SetoranSampah;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class LaporanController extends Controller
{
    private const JENIS = [
        'ALL' => 'Semua jenis iuran',
        'IURAN_SAMPAH' => 'Iuran Sampah',
        'SUMBANGAN' => 'Sumbangan',
        'KEGIATAN_RT' => 'Kegiatan RT',
        'KEBERSIHAN' => 'Kebersihan',
        'DENDA' => 'Denda',
    ];

    private const STATUS = [
        'ALL' => 'Semua status',
        'BELUM' => 'Belum Bayar',
        'MENUNGGU_VERIFIKASI' => 'Menunggu Verifikasi',
        'LUNAS' => 'Lunas',
        'DITOLAK' => 'Ditolak',
    ];

    public function index(Request $request): Response
    {
        $filter = $this->filter($request);
        $keluarga = $request->user()->keluarga;

        if (! $keluarga) {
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

        return Inertia::render('Warga/Laporan/Index', [
            ...$this->buildData($keluarga, $filter),
            'filters' => $filter,
            'opsi_jenis' => self::JENIS,
            'opsi_status' => self::STATUS,
        ]);
    }

    public function exportPdf(Request $request): \Illuminate\Http\Response
    {
        $filter = $this->filter($request);
        $keluarga = $this->keluargaLaporan($request);
        $data = $this->buildData($keluarga, $filter);
        $data['pengaturan'] = Pengaturan::current();

        return Pdf::loadView('laporan.warga', $data)->setPaper('A4', 'portrait')
            ->download($this->namaFile($keluarga, $filter, 'pdf'))
            ->header('Cache-Control', 'private, no-store');
    }

    public function cetak(Request $request): \Illuminate\Http\Response
    {
        $filter = $this->filter($request);
        $keluarga = $this->keluargaLaporan($request);
        $data = $this->buildData($keluarga, $filter);
        $data['pengaturan'] = Pengaturan::current();

        return Pdf::loadView('laporan.warga', $data)->setPaper('A4', 'portrait')
            ->stream($this->namaFile($keluarga, $filter, 'pdf'))
            ->header('Cache-Control', 'private, no-store');
    }

    public function exportExcel(Request $request): BinaryFileResponse
    {
        $filter = $this->filter($request);
        $keluarga = $this->keluargaLaporan($request);
        $data = $this->buildData($keluarga, $filter);
        $pengaturan = Pengaturan::current();

        $filename = $this->namaFile($keluarga, $filter, 'xlsx');
        $tempFile = tempnam(sys_get_temp_dir(), 'laporan');
        abort_unless($tempFile, 500);

        try {
            $this->tulisExcel($tempFile, $data, $keluarga, $pengaturan);
        } catch (Throwable $error) {
            unlink($tempFile);

            throw $error;
        }

        return response()->download($tempFile, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control' => 'private, no-store',
        ])->deleteFileAfterSend();
    }

    /** @param array<string, mixed> $data */
    private function tulisExcel(string $tempFile, array $data, Keluarga $keluarga, Pengaturan $pengaturan): void
    {
        $writer = new Writer;
        $writer->openToFile($tempFile);

        // ─── HEADER ───
        $writer->addRow(Row::fromValues(['LAPORAN WARGA OPBM']));
        $writer->addRow(Row::fromValues(['Wilayah', $pengaturan->wilayah() ?? '-']));
        $writer->addRow(Row::fromValues(['Kepala Keluarga', $keluarga->nama_kk]));
        $writer->addRow(Row::fromValues(['NIK KK', $keluarga->nik_kk]));
        $writer->addRow(Row::fromValues(['Alamat', $keluarga->alamatLengkap()]));
        $writer->addRow(Row::fromValues(['Tipe Keluarga', $keluarga->tipe_keluarga === 'RUMAH_KOS' ? 'Rumah Kos' : 'Keluarga']));
        $writer->addRow(Row::fromValues(['Periode', $data['label_filter']['periode']]));
        $writer->addRow(Row::fromValues(['Jenis iuran', $data['label_filter']['jenis']]));
        $writer->addRow(Row::fromValues(['Status pembayaran', $data['label_filter']['status']]));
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
                self::STATUS[$iuran['status']] ?? $iuran['status'],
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
    }

    /** @return array{bulan: string, jenis: string, status: string} */
    private function filter(Request $request): array
    {
        $filter = $request->validate([
            'bulan' => 'nullable|date_format:Y-m',
            'jenis' => ['nullable', Rule::in(array_keys(self::JENIS))],
            'status' => ['nullable', Rule::in(array_keys(self::STATUS))],
        ]);

        return ['bulan' => $filter['bulan'] ?? '', 'jenis' => $filter['jenis'] ?? 'ALL', 'status' => $filter['status'] ?? 'ALL'];
    }

    private function keluargaLaporan(Request $request): Keluarga
    {
        $keluarga = $request->user()->keluarga;
        abort_unless($keluarga, 404, 'Data keluarga belum tersedia');

        return $keluarga;
    }

    /** @param array{bulan: string, jenis: string, status: string} $filter */
    private function namaFile(Keluarga $keluarga, array $filter, string $format): string
    {
        return 'laporan-warga-'.str_replace(' ', '-', $keluarga->nama_kk).'-'.($filter['bulan'] ?: now()->format('Y-m')).'.'.$format;
    }

    /** @param array{bulan: string, jenis: string, status: string} $filter */
    private function buildData(Keluarga $keluarga, array $filter): array
    {
        $bulan = $filter['bulan'] === '' ? null : Carbon::parse($filter['bulan'].'-01')->startOfMonth();
        $batas = $bulan?->copy()->addMonth();
        $iuran = Iuran::where('keluarga_id', $keluarga->id)
            ->when($bulan, fn ($query) => $query->where('bulan', '>=', $bulan->toDateString())->where('bulan', '<', $batas->toDateString()))
            ->when($filter['jenis'] !== 'ALL', fn ($query) => $query->where('jenis', $filter['jenis']))
            ->when($filter['status'] !== 'ALL', fn ($query) => $query->where('status', $filter['status']));
        $setoran = SetoranSampah::where('keluarga_id', $keluarga->id)
            ->when($bulan, fn ($query) => $query->where('tgl_setor', '>=', $bulan)->where('tgl_setor', '<', $batas));

        $iuranKK = (clone $iuran)
            ->orderByDesc('bulan')
            ->orderByDesc('created_at')
            ->limit(30)
            ->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'nama_lengkap' => $i->namaLengkap(),
                'icon_jenis' => $i->iconJenis(),
                'bulan_label' => $i->bulan->locale('id')->translatedFormat('F Y'),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'metode' => $i->metode,
                'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y'),
            ])
            ->values();

        // Riwayat Setoran Sampah KK
        $setoranKK = (clone $setoran)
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
        $totalPoinKK = (clone $setoran)->sum('poin_didapat');
        $totalSampahKK = (clone $setoran)->sum('berat_kg');
        $totalLunasKK = (clone $iuran)->where('status', 'LUNAS')->sum('jumlah');
        $totalBelumKK = (clone $iuran)->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'DITOLAK'])->sum('jumlah');

        return [
            'keluarga' => [
                'id' => $keluarga->id,
                'nik_kk' => $keluarga->nik_kk,
                'nama_kk' => $keluarga->nama_kk,
                'tipe_keluarga' => $keluarga->tipe_keluarga,
                'alamat_lengkap' => $keluarga->alamatLengkap(),
            ],
            'label_filter' => [
                'periode' => $bulan?->locale('id')->translatedFormat('F Y') ?? 'Semua bulan',
                'jenis' => self::JENIS[$filter['jenis']],
                'status' => self::STATUS[$filter['status']],
            ],
            'label_status' => self::STATUS,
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
