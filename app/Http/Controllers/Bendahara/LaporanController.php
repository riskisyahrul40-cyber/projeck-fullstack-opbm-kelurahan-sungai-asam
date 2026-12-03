<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Iuran;
use App\Models\SetoranRt;
use App\Models\Keluarga;
use App\Models\Kas;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

class LaporanController extends Controller
{
    // =========================================================================
    // KODE LAMA (TIDAK DIUBAH SAMA SEKALI)
    // =========================================================================
    private function getData($bulan, $filterJenis = 'ALL', $filterStatus = 'ALL')
    {
        $rtId = Auth::user()->rt_id;
        $startOfMonth = Carbon::parse($bulan)->startOfMonth();
        $endOfMonth = Carbon::parse($bulan)->endOfMonth();
        
        $startOfLastYear = Carbon::parse($bulan)->subYear()->startOfMonth();
        $endOfLastYear = Carbon::parse($bulan)->subYear()->endOfMonth();

        // 1. Pemasukan Per Kategori (Tahun Ini)
        $pemasukanQuery = Iuran::whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->whereBetween('bulan', [$startOfMonth, $endOfMonth])
            ->where('status', 'LUNAS');

        if ($filterJenis !== 'ALL') {
            $pemasukanQuery->where('jenis', $filterJenis);
        }

        $pemasukan = $pemasukanQuery->select('jenis', DB::raw('sum(jumlah) as total'))
            ->groupBy('jenis')
            ->get();

        // 2. Pemasukan Per Kategori (Tahun Lalu)
        $pemasukanLaluQuery = Iuran::whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->whereBetween('bulan', [$startOfLastYear, $endOfLastYear])
            ->where('status', 'LUNAS');

        if ($filterJenis !== 'ALL') {
            $pemasukanLaluQuery->where('jenis', $filterJenis);
        }

        $pemasukanLalu = $pemasukanLaluQuery->select('jenis', DB::raw('sum(jumlah) as total'))
            ->groupBy('jenis')
            ->get();

        // ⭐ 3. Ambil Data Kas Manual (Masuk & Keluar)
        $kasMasuk = Kas::where('rt_id', $rtId)
            ->whereBetween('tanggal', [$startOfMonth, $endOfMonth])
            ->where('tipe', 'MASUK')
            ->sum('jumlah');

        $kasKeluar = Kas::where('rt_id', $rtId)
            ->whereBetween('tanggal', [$startOfMonth, $endOfMonth])
            ->where('tipe', 'KELUAR')
            ->sum('jumlah');

        $kasMasukLalu = Kas::where('rt_id', $rtId)
            ->whereBetween('tanggal', [$startOfLastYear, $endOfLastYear])
            ->where('tipe', 'MASUK')
            ->sum('jumlah');

        $kasKeluarLalu = Kas::where('rt_id', $rtId)
            ->whereBetween('tanggal', [$startOfLastYear, $endOfLastYear])
            ->where('tipe', 'KELUAR')
            ->sum('jumlah');

        // 4. Total Pengeluaran dari Setor Paguyuban
        $pengeluaranSetor = SetoranRt::where('rt_id', $rtId)
            ->whereBetween('bulan', [$startOfMonth, $endOfMonth])
            ->where('status', 'DITERIMA')
            ->sum('total_disetor');
            
        $pengeluaranSetorLalu = SetoranRt::where('rt_id', $rtId)
            ->whereBetween('bulan', [$startOfLastYear, $endOfLastYear])
            ->where('status', 'DITERIMA')
            ->sum('total_disetor');

        // 5. Kalkulasi Total (Iuran + Kas Masuk)
        $totalIuran = $pemasukan->sum('total');
        $totalIuranLalu = $pemasukanLalu->sum('total');
        
        $totalPemasukan = $totalIuran + $kasMasuk;
        $totalPemasukanLalu = $totalIuranLalu + $kasMasukLalu;

        // 6. Kalkulasi Total Pengeluaran (Setor + Kas Keluar)
        $totalPengeluaran = $pengeluaranSetor + $kasKeluar;
        $totalPengeluaranLalu = $pengeluaranSetorLalu + $kasKeluarLalu;

        // 7. Total Tunggakan
        $tunggakanQuery = Iuran::whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->whereBetween('bulan', [$startOfMonth, $endOfMonth])
            ->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'BELUM_BAYAR']);

        if ($filterJenis !== 'ALL') {
            $tunggakanQuery->where('jenis', $filterJenis);
        }
        $totalTunggakan = $tunggakanQuery->sum('jumlah');

        return [
            'bulan' => $bulan,
            'bulan_label' => $startOfMonth->translatedFormat('F Y'),
            'rt' => Auth::user()->rt->nama_rt ?? 'RT',
            'pemasukan' => $pemasukan,
            'pemasukan_lalu' => $pemasukanLalu,
            
            'total_iuran' => (float) $totalIuran,
            'kas_masuk' => (float) $kasMasuk,
            'total_pemasukan' => (float) $totalPemasukan,
            'total_pemasukan_lalu' => (float) $totalPemasukanLalu,

            'total_setor' => (float) $pengeluaranSetor,
            'kas_keluar' => (float) $kasKeluar,
            'total_pengeluaran' => (float) $totalPengeluaran,
            'pengeluaran_lalu' => (float) $totalPengeluaranLalu,

            'saldo' => (float) ($totalPemasukan - $totalPengeluaran),
            'saldo_lalu' => (float) ($totalPemasukanLalu - $totalPengeluaranLalu),
            'total_tunggakan' => (float) $totalTunggakan,
        ];
    }

    public function index(Request $request)
    {
        $bulan = $request->input('bulan', date('Y-m'));
        $filterJenis = $request->input('jenis', 'ALL');
        $filterStatus = $request->input('status', 'ALL');

        $data = $this->getData($bulan, $filterJenis);

        $detailWargaQuery = Keluarga::where('rt_id', Auth::user()->rt_id)
            ->where('status', 'AKTIF')
            ->with(['iuran' => function($q) use ($bulan, $filterJenis) {
                $q->whereMonth('bulan', Carbon::parse($bulan)->month)
                  ->whereYear('bulan', Carbon::parse($bulan)->year);
                
                if ($filterJenis !== 'ALL') {
                    $q->where('jenis', $filterJenis);
                }
            }]);

        $detailWarga = $detailWargaQuery->get()->map(function($kk) {
            $totalTagihan = $kk->iuran->sum('jumlah');
            $totalLunas = $kk->iuran->where('status', 'LUNAS')->sum('jumlah');
            $sisaTunggakan = $totalTagihan - $totalLunas;
            
            $status = 'BELUM_LUNAS';
            if ($totalTagihan > 0 && $sisaTunggakan <= 0) {
                $status = 'LUNAS';
            } elseif ($totalTagihan == 0) {
                $status = 'TIDAK_ADA_TAGIHAN';
            }

            return [
                'id' => $kk->id,
                'nama_kk' => $kk->nama_kk,
                'nik_kk' => $kk->nik_kk,
                'tipe' => $kk->tipe_keluarga === 'RUMAH_KOS' ? 'Kos' : 'Biasa',
                'total_tagihan' => (float) $totalTagihan,
                'total_lunas' => (float) $totalLunas,
                'sisa_tunggakan' => (float) $sisaTunggakan,
                'status' => $status,
            ];
        });

        if ($filterStatus !== 'ALL') {
            $detailWarga = $detailWarga->filter(fn($w) => $w['status'] === $filterStatus)->values();
        }

        return Inertia::render('Bendahara/Laporan/Index', [
            'bulan' => $bulan,
            'filter_jenis' => $filterJenis,
            'filter_status' => $filterStatus,
            'data' => $data,
            'detail_warga' => $detailWarga,
        ]);
    }

    public function exportPdf(Request $request)
    {
        $bulan = $request->input('bulan', date('Y-m'));
        $filterJenis = $request->input('jenis', 'ALL');
        $data = $this->getData($bulan, $filterJenis);

        $pdf = PDF::loadView('pdf.laporan_keuangan', compact('data'))
            ->setPaper('a4', 'portrait');
            
        return $pdf->download('Laporan_Keuangan_' . $data['bulan_label'] . '.pdf');
    }

    public function exportExcel(Request $request)
    {
        $bulan = $request->input('bulan', date('Y-m'));
        $filterJenis = $request->input('jenis', 'ALL');
        $data = $this->getData($bulan, $filterJenis);

        $filename = "Laporan_Keuangan_" . $data['bulan_label'] . ".xls";

        header("Content-Type: application/vnd.ms-excel");
        header("Content-Disposition: attachment; filename=\"$filename\"");
        header("Pragma: no-cache");
        header("Expires: 0");

        return view('pdf.laporan_excel', compact('data'));
    }

    // =========================================================================
    // ⭐ KODE BARU UNTUK LAPORAN KAS (SUDAH DIPERBAIKI PATH-NYA) ⭐
    // =========================================================================

    private function getDataKas(Request $request)
    {
        $rtId = Auth::user()->rt_id;

        $kas = Kas::where('rt_id', $rtId)->get()->map(function($k) {
            return [
                'id' => 'kas-'.$k->id, 'real_id' => $k->id, 'tanggal' => $k->tanggal->format('Y-m-d'),
                'keterangan' => $k->keterangan, 'tipe' => $k->tipe, 'jumlah' => (float) $k->jumlah,
                'sumber' => 'Manual', 'is_manual' => true,
            ];
        });

        $iuran = Iuran::with('keluarga')->whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->where('status', 'LUNAS')->get()->map(function($i) {
                return [
                    'id' => 'iuran-'.$i->id, 'real_id' => $i->id, 'tanggal' => Carbon::parse($i->bulan)->format('Y-m-d'),
                    'keterangan' => 'Iuran ' . str_replace('_', ' ', $i->jenis) . ' - ' . ($i->keluarga->nama_kk ?? 'Warga'),
                    'tipe' => 'MASUK', 'jumlah' => (float) $i->jumlah, 'sumber' => 'Otomatis (Iuran)',
                    'is_manual' => false, 'jenis_iuran' => $i->jenis,
                ];
            });

        $setoran = SetoranRt::where('rt_id', $rtId)->where('status', 'DITERIMA')->get()->map(function($s) {
            return [
                'id' => 'setoran-'.$s->id, 'real_id' => $s->id, 'tanggal' => Carbon::parse($s->bulan)->format('Y-m-d'),
                'keterangan' => 'Setor ke Paguyuban (' . Carbon::parse($s->bulan)->translatedFormat('F Y') . ')',
                'tipe' => 'KELUAR', 'jumlah' => (float) $s->total_disetor, 'sumber' => 'Otomatis (Setoran)', 'is_manual' => false,
            ];
        });

        $allTransactions = $kas->concat($iuran)->concat($setoran);

        // Terapkan Filter Bulan
        if ($request->filled('bulan')) {
            $allTransactions = $allTransactions->filter(fn($item) => str_starts_with($item['tanggal'], $request->bulan));
        }
        // Terapkan Filter Pencarian
        if ($request->filled('search')) {
            $search = strtolower($request->search);
            $allTransactions = $allTransactions->filter(fn($item) => str_contains(strtolower($item['keterangan']), $search));
        }

        $allTransactions = $allTransactions->sortByDesc('tanggal')->values();

        $totalMasuk = $allTransactions->where('tipe', 'MASUK')->sum('jumlah');
        $totalKeluar = $allTransactions->where('tipe', 'KELUAR')->sum('jumlah');
        $stats = ['total_masuk' => $totalMasuk, 'total_keluar' => $totalKeluar, 'saldo' => $totalMasuk - $totalKeluar];

        $laporan = ['masuk' => ['iuran' => [], 'manual' => 0], 'keluar' => ['setoran' => 0, 'manual' => 0]];

        foreach ($allTransactions as $trx) {
            if ($trx['tipe'] === 'MASUK') {
                if ($trx['is_manual']) {
                    $laporan['masuk']['manual'] += $trx['jumlah'];
                } else {
                    $jenis = $trx['jenis_iuran'] ?? 'LAINNYA';
                    if (!isset($laporan['masuk']['iuran'][$jenis])) $laporan['masuk']['iuran'][$jenis] = ['total' => 0, 'count' => 0];
                    $laporan['masuk']['iuran'][$jenis]['total'] += $trx['jumlah'];
                    $laporan['masuk']['iuran'][$jenis]['count']++;
                }
            } else {
                if ($trx['is_manual']) $laporan['keluar']['manual'] += $trx['jumlah'];
                else $laporan['keluar']['setoran'] += $trx['jumlah'];
            }
        }

        $bulan_label = $request->filled('bulan') ? Carbon::parse($request->bulan)->translatedFormat('F Y') : 'Semua Waktu';

        return compact('stats', 'laporan', 'bulan_label');
    }

    public function kas(Request $request)
    {
        $data = $this->getDataKas($request);

        return Inertia::render('Bendahara/Laporan/Kas', [
            'filters' => $request->only(['search', 'bulan']),
            'stats' => $data['stats'],
            'laporan' => $data['laporan'],
            'bulan_label' => $data['bulan_label'],
        ]);
    }

    public function exportKasExcel(Request $request)
    {
        $data = $this->getDataKas($request);
        $filename = 'Laporan_Keuangan_Kas_' . str_replace(' ', '_', $data['bulan_label']) . '.xls';

        // ⭐ PERBAIKAN: Gunakan 'laporan.exports.' karena foldernya ada di dalam laporan
        $html = view('laporan.exports.laporan-kas-excel', $data)->render();

        return response($html, 200, [
            'Content-Type' => 'application/vnd.ms-excel',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ]);
    }

    public function exportKasWord(Request $request)
    {
        $data = $this->getDataKas($request);
        $filename = 'Laporan_Keuangan_Kas_' . str_replace(' ', '_', $data['bulan_label']) . '.doc';
        
        // ⭐ PERBAIKAN: Gunakan 'laporan.exports.' karena foldernya ada di dalam laporan
        $html = view('laporan.exports.laporan-kas-word', $data)->render();

        return response($html, 200, [
            'Content-Type' => 'application/msword',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ]);
    }
}