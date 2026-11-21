<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Pengaturan;

class PengaturanSeeder extends Seeder
{
    public function run(): void
    {
        Pengaturan::updateOrCreate(
            ['id' => 1],
            [
                'nama_rt' => 'RT 03',
                'nama_rw' => null,
                'alamat_sekretariat' => null,
                'iuran_kk' => 20000,
                'iuran_kos' => 20000,
                'poin_per_kg_plastik' => 10,
                'poin_per_kg_kertas' => 5,
                'poin_per_kg_organik' => 2,
                'metode_cash_aktif' => true,
                'metode_transfer_aktif' => true,
                'metode_qris_aktif' => true,
            ]
        );

        $this->command->info('✅ Pengaturan default dibuat.');
    }
}