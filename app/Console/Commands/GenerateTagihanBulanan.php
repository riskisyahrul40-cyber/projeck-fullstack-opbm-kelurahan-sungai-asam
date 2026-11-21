<?php

namespace App\Console\Commands;

use App\Services\TagihanService;
use Illuminate\Console\Command;
use Carbon\Carbon;

class GenerateTagihanBulanan extends Command
{
    protected $signature = 'opbm:generate-tagihan {--bulan=}';
    protected $description = 'Generate tagihan iuran bulanan untuk semua KK aktif';

    public function handle(TagihanService $service)
    {
        $bulan = $this->option('bulan')
            ? Carbon::parse($this->option('bulan'))->startOfMonth()->toDateString()
            : Carbon::now()->startOfMonth()->toDateString();

        $this->info("Generate tagihan untuk bulan: {$bulan}");

        $result = $service->generateBulanan($bulan);

        $this->info("✅ Sukses: {$result['sukses']} KK");
        $this->info("⏭️ Skip (sudah ada): {$result['skip']} KK");

        return self::SUCCESS;
    }
}