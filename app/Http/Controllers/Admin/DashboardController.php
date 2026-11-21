<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use App\Models\Rt;
use App\Models\Keluarga;
use App\Models\AnggotaKeluarga;
use App\Models\Iuran;
use App\Models\SetoranRt;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $bulanIni = now()->startOfMonth();

        $statistik = [
            'total_rt' => Rt::count(),
            'total_rt_aktif' => Rt::where('status', 'AKTIF')->count(),
            'total_keluarga' => Keluarga::where('status', 'AKTIF')->count(),
            'total_warga' => AnggotaKeluarga::where('status', 'AKTIF')->count(),
            'kas_bulan_ini' => (float) SetoranRt::where('bulan', $bulanIni)
                ->where('status', 'DITERIMA')->sum('total_disetor'),
            'kas_total' => (float) SetoranRt::where('status', 'DITERIMA')->sum('total_disetor'),
        ];

        // Status setoran per RT bulan ini
        $statusSetoran = Rt::where('status', 'AKTIF')
            ->orderBy('kode_rt')
            ->get()
            ->map(function ($rt) use ($bulanIni) {
                $setoran = SetoranRt::where('rt_id', $rt->id)
                    ->where('bulan', $bulanIni)
                    ->first();

                $totalKk = Keluarga::where('rt_id', $rt->id)
                    ->where('status', 'AKTIF')
                    ->where('tipe_keluarga', 'BIASA')->count();
                $totalKos = Keluarga::where('rt_id', $rt->id)
                    ->where('status', 'AKTIF')
                    ->where('tipe_keluarga', 'RUMAH_KOS')->count();

                $target = ($totalKk * $rt->iuran_kk) + ($totalKos * $rt->iuran_kos);

                return [
                    'id' => $rt->id,
                    'kode_rt' => $rt->kode_rt,
                    'nama_rt' => $rt->nama_rt,
                    'target' => (float) $target,
                    'total_disetor' => $setoran ? (float) $setoran->total_disetor : 0,
                    'status_setoran' => $setoran?->status ?? 'BELUM_SETOR',
                    'tgl_setor' => $setoran?->tgl_setor?->format('d M Y'),
                ];
            });

        $menungguKonfirmasi = SetoranRt::where('status', 'MENUNGGU')->count();

        // Grafik kas 6 bulan
        $grafikKas = [];
        for ($i = 5; $i >= 0; $i--) {
            $bulan = now()->subMonths($i)->startOfMonth();
            $kas = SetoranRt::where('bulan', $bulan)
                ->where('status', 'DITERIMA')
                ->sum('total_disetor');

            $grafikKas[] = [
                'bulan' => $bulan->translatedFormat('M Y'),
                'kas' => (float) $kas,
            ];
        }

        // Aktivitas terbaru
        $aktivitas = SetoranRt::with('rt')
            ->orderByDesc('updated_at')
            ->limit(10)
            ->get()
            ->map(function ($s) {
                $icon = match ($s->status) {
                    'DITERIMA' => '✅',
                    'DITOLAK' => '❌',
                    'MENUNGGU' => '⏳',
                    default => '💰',
                };
                $judul = match ($s->status) {
                    'DITERIMA' => "Setoran {$s->rt->nama_rt} diterima",
                    'DITOLAK' => "Setoran {$s->rt->nama_rt} ditolak",
                    default => "Setoran {$s->rt->nama_rt} menunggu",
                };
                return [
                    'icon' => $icon,
                    'judul' => $judul,
                    'waktu' => $s->updated_at->diffForHumans(),
                ];
            });

        return Inertia::render('Admin/Dashboard', [
            'statistik' => $statistik,
            'status_setoran' => $statusSetoran,
            'menunggu_konfirmasi' => $menungguKonfirmasi,
            'grafik_kas' => $grafikKas,
            'aktivitas' => $aktivitas,
            'bulan_label' => $bulanIni->translatedFormat('F Y'),
        ]);
    }
}