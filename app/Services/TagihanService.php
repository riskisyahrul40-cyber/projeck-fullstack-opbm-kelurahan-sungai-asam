<?php

namespace App\Services;

use App\Models\Keluarga;
use App\Models\Iuran;
use App\Models\Pengaturan;
use Carbon\Carbon;

class TagihanService
{
    /**
     * Generate tagihan bulanan untuk SEMUA KK aktif
     */
    public function generateBulanan(string $bulan): array
    {
        $bulanDate = Carbon::parse($bulan)->startOfMonth();
        $keluarga = Keluarga::where('status', 'AKTIF')->get();

        $sukses = 0;
        $skip = 0;

        foreach ($keluarga as $kk) {
            if ($this->generateUntukKeluarga($kk, $bulanDate)) {
                $sukses++;
            } else {
                $skip++;
            }
        }

        return [
            'sukses' => $sukses,
            'skip' => $skip,
            'bulan' => $bulanDate->format('F Y'),
        ];
    }

    /**
     * Generate tagihan untuk 1 KK tertentu
     * Return true kalau berhasil buat, false kalau sudah ada
     */
    public function generateUntukKeluarga(Keluarga $keluarga, ?Carbon $bulan = null): bool
    {
        $bulan = $bulan ? $bulan->copy()->startOfMonth() : now()->startOfMonth();

        // Kalau KK tidak aktif, skip
        if ($keluarga->status !== 'AKTIF') {
            return false;
        }

        // Cek sudah ada tagihan bulan ini?
        $exists = Iuran::where('keluarga_id', $keluarga->id)
            ->where('bulan', $bulan)
            ->exists();

        if ($exists) {
            return false;
        }

        // Snapshot nominal dari pengaturan saat ini
        $pengaturan = Pengaturan::current();
        $jumlah = $keluarga->tipe_keluarga === 'RUMAH_KOS'
            ? $pengaturan->iuran_kos
            : $pengaturan->iuran_kk;

        Iuran::create([
            'keluarga_id' => $keluarga->id,
            'bulan' => $bulan,
            'jumlah' => $jumlah,
            'status' => 'BELUM',
        ]);

        return true;
    }

    /**
     * Pastikan KK punya tagihan bulan ini
     * (dipanggil saat warga login / buka halaman iuran)
     */
    public function pastikanTagihanBulanIni(Keluarga $keluarga): void
    {
        $this->generateUntukKeluarga($keluarga, now()->startOfMonth());
    }
}