<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\AnggotaKeluarga;
use App\Models\Iuran;
use App\Models\Keluarga;
use App\Models\SetoranRt;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $rtId = $user->rt_id;
        $bulanIni = now()->startOfMonth();

        // 1. Statistik Dasar
        $totalKk = Keluarga::where('rt_id', $rtId)->where('status', 'AKTIF')->count();
        $totalWarga = AnggotaKeluarga::whereHas('keluarga', fn ($q) => $q->where('rt_id', $rtId))->where('status', 'AKTIF')->count();

        // 2. Iuran Terkumpul Bulan Ini
        $iuranBulanIni = Iuran::whereHas('keluarga', fn ($q) => $q->where('rt_id', $rtId))
            ->whereMonth('bulan', $bulanIni->month)->whereYear('bulan', $bulanIni->year)
            ->where('status', 'LUNAS')->sum('jumlah');

        // 3. Sisa Kas RT
        $totalIuranMasuk = Iuran::whereHas('keluarga', fn ($q) => $q->where('rt_id', $rtId))->where('status', 'LUNAS')->sum('jumlah');
        $totalSetor = SetoranRt::where('rt_id', $rtId)->jumlahDiterima();
        $sisaKas = $totalIuranMasuk - $totalSetor;

        // 4. Tagihan Belum Lunas (Dihitung per KK, total semua tunggakannya)
        $tagihanBelumLunas = Keluarga::where('rt_id', $rtId)
            ->where('status', 'AKTIF')
            ->whereHas('iuran', function ($q) use ($bulanIni) {
                $q->whereMonth('bulan', $bulanIni->month)
                    ->whereYear('bulan', $bulanIni->year)
                    ->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'DITOLAK']);
            })
            ->withSum(['iuran' => function ($q) use ($bulanIni) {
                $q->whereMonth('bulan', $bulanIni->month)
                    ->whereYear('bulan', $bulanIni->year)
                    ->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'DITOLAK']);
            }], 'jumlah')
            ->get()
            ->map(fn ($kk) => [
                'id' => $kk->id,
                'nama_kk' => $kk->nama_kk,
                'nik_kk' => $kk->nik_kk,
                'tipe' => match ($kk->tipe_keluarga) {
                    'RUMAH_KOS' => 'Kos',
                    'PELAKU_USAHA' => 'Pelaku Usaha',
                    default => 'Biasa',
                },
                'nominal' => (float) $kk->iuran_sum_jumlah, // Total semua yang belum dibayar
                'status' => 'BELUM_LUNAS',
            ]);

        // 5. Grafik 6 Bulan Terakhir
        $grafikIuran = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = $bulanIni->copy()->subMonths($i);
            $total = Iuran::whereHas('keluarga', fn ($q) => $q->where('rt_id', $rtId))
                ->whereMonth('bulan', $date->month)->whereYear('bulan', $date->year)
                ->where('status', 'LUNAS')->sum('jumlah');
            $grafikIuran[] = [
                'bulan' => $date->translatedFormat('M'),
                'total' => (float) $total,
            ];
        }

        return Inertia::render('Bendahara/Dashboard', [
            'statistik' => [
                'total_kk' => $totalKk,
                'total_warga' => $totalWarga,
                'iuran_bulan_ini' => (float) $iuranBulanIni,
                'sisa_kas' => (float) $sisaKas,
                'jumlah_menunggak' => $tagihanBelumLunas->count(),
            ],
            'tagihan_belum_lunas' => $tagihanBelumLunas,
            'grafik_iuran' => $grafikIuran,
            'bulan_label' => $bulanIni->translatedFormat('F Y'),
        ]);
    }
}
