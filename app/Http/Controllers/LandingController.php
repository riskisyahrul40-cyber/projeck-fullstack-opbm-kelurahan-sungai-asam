<?php

namespace App\Http\Controllers;

use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\Pengaturan;
use App\Models\Rt;
use App\Services\JadwalRt;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(JadwalRt $jadwal): Response
    {
        $pengaturan = Pengaturan::current();
        $rt = $this->rtPublik();

        $totalKK = Keluarga::where('status', 'AKTIF')->count();
        $totalWarga = AnggotaKeluarga::where('status', 'AKTIF')->count();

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
            ],
            'jadwal' => $rt ? array_map(fn (string $hari, array $waktu) => [
                'hari' => $hari,
                'jam' => $waktu['aktif'] ? $waktu['mulai'].'–'.$waktu['selesai'] : null,
            ], JadwalRt::HARI, $jadwal->baca($rt->id)) : [],
        ]);
    }

    public function help(): Response
    {
        $rt = $this->rtPublik();

        return Inertia::render('Help', [
            'whatsapp_pendaftaran' => config('opbm.whatsapp_pendaftaran_rt15'),
            'pengaturan' => [
                'wilayah' => $rt?->wilayah() ?? 'RT 15',
                'alamat_sekretariat' => $rt?->alamat_sekretariat,
            ],
        ]);
    }

    private function rtPublik(): ?Rt
    {
        return Rt::where('kode_rt', '15')->where('status', 'AKTIF')->first();
    }
}
