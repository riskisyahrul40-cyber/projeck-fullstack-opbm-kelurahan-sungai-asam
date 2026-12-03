<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Kas;
use App\Models\Iuran;
use App\Models\SetoranRt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;

class KasController extends Controller
{
    public function index(Request $request)
    {
        $rtId = Auth::user()->rt_id;

        // 1. Ambil Data Kas Manual
        $kas = Kas::where('rt_id', $rtId)->get()->map(function($k) {
            return [
                'id' => 'kas-'.$k->id,
                'real_id' => $k->id,
                'tanggal' => $k->tanggal->format('Y-m-d'),
                'keterangan' => $k->keterangan,
                'tipe' => $k->tipe,
                'jumlah' => (float) $k->jumlah,
                'sumber' => 'Manual',
                'is_manual' => true,
            ];
        });

        // 2. Ambil Data Iuran (Otomatis Masuk)
        $iuran = Iuran::with('keluarga')->whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->where('status', 'LUNAS')
            ->get()->map(function($i) {
                return [
                    'id' => 'iuran-'.$i->id,
                    'real_id' => $i->id,
                    'tanggal' => Carbon::parse($i->bulan)->format('Y-m-d'),
                    'keterangan' => 'Iuran ' . str_replace('_', ' ', $i->jenis) . ' - ' . ($i->keluarga->nama_kk ?? 'Warga'),
                    'tipe' => 'MASUK',
                    'jumlah' => (float) $i->jumlah,
                    'sumber' => 'Otomatis (Iuran)',
                    'is_manual' => false,
                    'jenis_iuran' => $i->jenis, // ⭐ Tambahan untuk grouping laporan
                ];
            });

        // 3. Ambil Data Setoran Paguyuban (Otomatis Keluar)
        $setoran = SetoranRt::where('rt_id', $rtId)
            ->where('status', 'DITERIMA')
            ->get()->map(function($s) {
                return [
                    'id' => 'setoran-'.$s->id,
                    'real_id' => $s->id,
                    'tanggal' => Carbon::parse($s->bulan)->format('Y-m-d'),
                    'keterangan' => 'Setor ke Paguyuban (' . Carbon::parse($s->bulan)->translatedFormat('F Y') . ')',
                    'tipe' => 'KELUAR',
                    'jumlah' => (float) $s->total_disetor,
                    'sumber' => 'Otomatis (Setoran)',
                    'is_manual' => false,
                ];
            });

        // Gabungkan semua transaksi
        $allTransactions = $kas->concat($iuran)->concat($setoran);

        // ═══ TERAPKAN FILTER ═══
        
        // Filter Bulan (format YYYY-MM)
        if ($request->filled('bulan')) {
            $allTransactions = $allTransactions->filter(function($item) use ($request) {
                return str_starts_with($item['tanggal'], $request->bulan);
            });
        }

        // Filter Tipe (MASUK / KELUAR)
        if ($request->filled('tipe')) {
            $allTransactions = $allTransactions->where('tipe', $request->tipe);
        }

        // Filter Sumber (Manual, Iuran, Setoran)
        if ($request->filled('sumber')) {
            $sumberMap = [
                'MANUAL' => 'Manual',
                'IURAN' => 'Otomatis (Iuran)',
                'SETORAN' => 'Otomatis (Setoran)',
            ];
            if (isset($sumberMap[$request->sumber])) {
                $allTransactions = $allTransactions->where('sumber', $sumberMap[$request->sumber]);
            }
        }

        // Filter Pencarian Teks
        if ($request->filled('search')) {
            $search = strtolower($request->search);
            $allTransactions = $allTransactions->filter(function ($item) use ($search) {
                return str_contains(strtolower($item['keterangan']), $search);
            });
        }

        // Urutkan dari yang terbaru
        $allTransactions = $allTransactions->sortByDesc('tanggal')->values();

        // ═══ HITUNG STATISTIK (Berdasarkan Filter) ═══
        $totalMasuk = $allTransactions->where('tipe', 'MASUK')->sum('jumlah');
        $totalKeluar = $allTransactions->where('tipe', 'KELUAR')->sum('jumlah');
        
        $stats = [
            'total_masuk' => $totalMasuk,
            'total_keluar' => $totalKeluar,
            'saldo' => $totalMasuk - $totalKeluar,
        ];

        // ═══ LOGIKA LAPORAN KEUANGAN (GROUPING) ═══
        $laporan = [
            'masuk' => [
                'iuran' => [],
                'manual' => 0,
            ],
            'keluar' => [
                'setoran' => 0,
                'manual' => 0,
            ]
        ];

        foreach ($allTransactions as $trx) {
            if ($trx['tipe'] === 'MASUK') {
                if ($trx['is_manual']) {
                    $laporan['masuk']['manual'] += $trx['jumlah'];
                } else {
                    $jenis = $trx['jenis_iuran'] ?? 'LAINNYA';
                    if (!isset($laporan['masuk']['iuran'][$jenis])) {
                        $laporan['masuk']['iuran'][$jenis] = ['total' => 0, 'count' => 0];
                    }
                    $laporan['masuk']['iuran'][$jenis]['total'] += $trx['jumlah'];
                    $laporan['masuk']['iuran'][$jenis]['count']++;
                }
            } else {
                if ($trx['is_manual']) {
                    $laporan['keluar']['manual'] += $trx['jumlah'];
                } else {
                    $laporan['keluar']['setoran'] += $trx['jumlah'];
                }
            }
        }

        // Manual Pagination
        $page = $request->get('page', 1);
        $perPage = 15;
        $paginated = new LengthAwarePaginator(
            $allTransactions->forPage($page, $perPage),
            $allTransactions->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return Inertia::render('Bendahara/Kas/Index', [
            'transaksis' => $paginated,
            'filters' => $request->only(['search', 'bulan', 'tipe', 'sumber']),
            'stats' => $stats,
            'laporan' => $laporan // ⭐ Kirim data laporan ke frontend
        ]);
    }

    public function store(Request $request)
    {
        $rtId = Auth::user()->rt_id;

        $validated = $request->validate([
            'tanggal' => 'required|date',
            'tipe' => 'required|in:MASUK,KELUAR',
            'jumlah' => 'required|numeric|min:1',
            'keterangan' => 'required|string|max:255',
        ]);

        Kas::create([
            'rt_id' => $rtId,
            'tanggal' => $validated['tanggal'],
            'tipe' => $validated['tipe'],
            'jumlah' => $validated['jumlah'],
            'keterangan' => $validated['keterangan'],
        ]);

        return back()->with('success', 'Transaksi manual berhasil dicatat.');
    }

    public function destroy(Kas $kas)
    {
        if ($kas->rt_id !== Auth::user()->rt_id) abort(403);
        
        $kas->delete();
        return back()->with('success', 'Transaksi manual berhasil dihapus.');
    }
}