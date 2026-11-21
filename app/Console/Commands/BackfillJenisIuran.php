<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Iuran;

class BackfillJenisIuran extends Command
{
    protected $signature = 'opbm:backfill-jenis';
    protected $description = 'Isi kolom jenis untuk data iuran lama yang kosong';

    public function handle()
    {
        // Cek jumlah yang belum punya jenis
        $total = Iuran::whereNull('jenis')
            ->orWhere('jenis', '')
            ->count();

        if ($total === 0) {
            $this->info('✅ Semua data sudah punya jenis. Tidak ada yang perlu di-backfill.');
            return self::SUCCESS;
        }

        $this->info("Ditemukan {$total} record lama. Mengisi jenis = IURAN_SAMPAH...");

        Iuran::whereNull('jenis')
            ->orWhere('jenis', '')
            ->update(['jenis' => 'IURAN_SAMPAH']);

        $this->info("✅ Selesai! {$total} record sudah diupdate.");
        return self::SUCCESS;
    }
}