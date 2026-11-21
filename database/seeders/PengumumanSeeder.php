<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Rt;
use App\Models\Pengumuman;
use App\Models\User;

class PengumumanSeeder extends Seeder
{
    public function run(): void
    {
        $rt01 = Rt::where('kode_rt', '01')->first();
        $ketua = $rt01 ? User::where('rt_id', $rt01->id)->where('role', 'admin')->first() : null;

        if ($rt01 && $ketua) {
            Pengumuman::updateOrCreate(
                ['judul' => 'Jadwal Penjemputan Sampah', 'rt_id' => $rt01->id],
                [
                    'isi' => 'Penjemputan sampah dilakukan SETIAP HARI Senin sampai Sabtu pukul 07:00 - 10:00 WIB.',
                    'kategori' => 'PENTING',
                    'dibuat_oleh' => $ketua->id,
                    'is_penting' => true,
                    'status' => 'AKTIF',
                ]
            );
        }

        $this->command->info('✅ Pengumuman contoh dibuat.');
    }
}