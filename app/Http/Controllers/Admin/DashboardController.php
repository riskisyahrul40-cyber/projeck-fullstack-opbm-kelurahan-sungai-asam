<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Services\RingkasanPaguyuban;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(RingkasanPaguyuban $laporan): Response
    {
        $bulanIni = now()->startOfMonth();
        $ringkasan = $laporan->buat($bulanIni);
        $grafik = collect(range(5, 0))->map(function (int $jarak) use ($bulanIni) {
            $bulan = $bulanIni->copy()->subMonths($jarak);

            return [
                'bulan' => $bulan->locale('id')->translatedFormat('M Y'),
                'kas' => SetoranRt::periode($bulan)->jumlahDiterima(),
            ];
        });
        $aktivitas = SetoranRt::with('rt')->latest('updated_at')->limit(10)->get()->map(fn (SetoranRt $setoran) => [
            'icon' => match ($setoran->status) {
                'DITERIMA' => '✅',
                'DITOLAK' => '❌',
                default => '⏳',
            },
            'judul' => $setoran->rt->nama_rt.' · '.RingkasanPaguyuban::STATUS[$setoran->status],
            'waktu' => $setoran->updated_at->diffForHumans(),
            'href' => route('admin.setoran.show', $setoran, absolute: false),
        ]);

        return Inertia::render('Admin/Dashboard', [
            'statistik' => [
                'total_rt' => Rt::count(),
                'total_rt_aktif' => Rt::where('status', 'AKTIF')->count(),
                'total_keluarga' => $ringkasan['total_kk'],
                'total_warga' => $ringkasan['total_warga'],
                'kas_bulan_ini' => $ringkasan['total_setoran'],
                'kas_total' => SetoranRt::query()->jumlahDiterima(),
            ],
            'status_setoran' => $ringkasan['rts'],
            'menunggu_konfirmasi' => $ringkasan['rts']->where('status', 'MENUNGGU')->count(),
            'grafik_kas' => $grafik,
            'aktivitas' => $aktivitas,
            'bulan' => $bulanIni->format('Y-m'),
            'bulan_label' => $ringkasan['bulan_label'],
        ]);
    }
}
