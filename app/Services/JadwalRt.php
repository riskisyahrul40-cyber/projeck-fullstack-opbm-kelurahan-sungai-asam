<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class JadwalRt
{
    public const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

    public function baca(?string $rtId): array
    {
        $jadwal = $rtId ? DB::table('jadwal_rt')->where('rt_id', $rtId)->value('hari') : null;

        return $jadwal ? json_decode($jadwal, true, flags: JSON_THROW_ON_ERROR) : array_map(
            fn () => ['aktif' => true, 'mulai' => '07:00', 'selesai' => '10:00'],
            self::HARI,
        );
    }
}
