<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Keluarga;
use App\Models\AnggotaKeluarga;
use App\Models\SetoranSampah;
use App\Models\Pengaturan;

class LandingController extends Controller
{
    public function index()
    {
        $pengaturan = Pengaturan::current();

        $totalKK = Keluarga::where('status', 'AKTIF')->count();
        $totalWarga = AnggotaKeluarga::where('status', 'AKTIF')->count();
        $totalKgSampah = SetoranSampah::sum('berat_kg');
        $totalPoin = SetoranSampah::sum('poin_didapat');

        return Inertia::render('Landing', [
            'pengaturan' => [
                'nama_rt' => $pengaturan->nama_rt,
                'nama_rw' => $pengaturan->nama_rw,
                'wilayah' => $pengaturan->wilayah(),
                'alamat_sekretariat' => $pengaturan->alamat_sekretariat,
                'iuran_kk' => $pengaturan->iuran_kk,
                'iuran_kos' => $pengaturan->iuran_kos,
            ],
            'statistik' => [
                'total_kk' => $totalKK,
                'total_warga' => $totalWarga,
                'total_kg_sampah' => round($totalKgSampah, 1),
                'total_poin' => $totalPoin,
            ],
        ]);
    }

    // ⭐ PASTIKAN METHOD INI ADA ⭐
    public function help()
    {
        $pengaturan = Pengaturan::current();

        return Inertia::render('Help', [
            'pengaturan' => [
                'nama_rt' => $pengaturan->nama_rt,
                'wilayah' => $pengaturan->wilayah(),
            ]
        ]);
    }
}