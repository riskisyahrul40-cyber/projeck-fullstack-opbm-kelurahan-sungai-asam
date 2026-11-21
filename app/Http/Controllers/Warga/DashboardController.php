<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use App\Models\Iuran;
use App\Models\SetoranSampah;
use App\Models\Keluarga; 
use Carbon\Carbon;
use Illuminate\Http\Request; 

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        $keluarga = $user->keluarga;

        // Jika user belum terhubung dengan data keluarga
        if (!$keluarga) {
            return Inertia::render('Warga/Dashboard', ['keluarga' => null]);
        }

        $rtId = $keluarga->rt_id;

        // ═══ DATA STATISTIK BULAN INI ═══
        $bulanIni = Carbon::now()->startOfMonth();
        $tagihanBulanIni = Iuran::where('keluarga_id', $keluarga->id)
            ->whereMonth('bulan', $bulanIni->month)
            ->whereYear('bulan', $bulanIni->year)
            ->get();

        $totalTagihan = $tagihanBulanIni->sum('jumlah');
        $totalLunas = $tagihanBulanIni->where('status', 'LUNAS')->sum('jumlah');
        $totalTunggakan = $tagihanBulanIni->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI'])->sum('jumlah');

        $tagihan = $tagihanBulanIni->take(5)->map(fn ($t) => [
            'id' => $t->id,
            'judul' => $t->namaLengkap(),
            'bulan' => $t->bulan->translatedFormat('F Y'),
            'jumlah' => (float) $t->jumlah,
            'status' => $t->status,
        ]);

        $totalPoinKK = SetoranSampah::where('keluarga_id', $keluarga->id)->sum('poin_didapat');

        
        // ⭐ ═══ LOGIKA RIWAYAT PEMBAYARAN OTOMATIS (TANPA PENCARIAN) ═══
        
        // Langsung ambil seluruh riwayat iuran berdasarkan ID keluarga yang sedang login
        $iurans = Iuran::where('keluarga_id', $keluarga->id)
            ->orderByDesc('bulan')
            ->get();

        // Kelompokkan berdasarkan Bulan & Tahun
        $riwayatPembayaran = $iurans->groupBy(function($item) {
            return $item->bulan->format('Y-m'); 
        })->map(function($group) {
            $total = $group->sum('jumlah');
            $lunas = $group->where('status', 'LUNAS')->sum('jumlah');
            $isLunas = ($total > 0 && $total == $lunas);

            return [
                'bulan_label' => $group->first()->bulan->translatedFormat('F Y'),
                'total_tagihan' => (float) $total,
                'total_lunas' => (float) $lunas,
                'status' => $isLunas ? 'LUNAS' : 'BELUM_LUNAS',
                'items' => $group->map(function($i) {
                    return [
                        'id' => $i->id,
                        'judul' => $i->namaLengkap(),
                        'jumlah' => (float) $i->jumlah,
                        'status' => $i->status
                    ];
                })->values()
            ];
        })->values();
        
        // ⭐ ═══ AKHIR LOGIKA RIWAYAT PEMBAYARAN ═══


        return Inertia::render('Warga/Dashboard', [
            'user' => ['nama' => $user->nama ?? $keluarga->nama_kk],
            'statistik' => [
                'total_tagihan' => (float) $totalTagihan,
                'total_lunas' => (float) $totalLunas,
                'total_tunggakan' => (float) $totalTunggakan,
                'poin' => (int) $totalPoinKK,
            ],
            'tagihan' => $tagihan,
            
            // ⭐ KIRIM DATA KELUARGA & RIWAYAT LANGSUNG KE REACT
            'riwayat_keluarga' => [
                'nama_kk' => $keluarga->nama_kk,
                'nik_kk' => $keluarga->nik_kk,
            ],
            'riwayat_pembayaran' => $riwayatPembayaran,
        ]);
    }
}