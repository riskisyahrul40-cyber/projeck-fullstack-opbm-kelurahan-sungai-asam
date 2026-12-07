<?php

use App\Models\Iuran;
use App\Services\NotifikasiTagihan;
use App\Services\PembayaranMidtrans;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule; // ⭐ Tambahkan ini

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ⭐ DAFTARKAN JADWAL OTOMATIS DI SINI
// Perintah ini akan berjalan otomatis setiap tanggal 1 pukul 00:00 (tengah malam)
Schedule::command('opbm:generate-tagihan')->monthlyOn(1, '00:00');

Artisan::command('opbm:ingatkan-tagihan', function (NotifikasiTagihan $notifikasi) {
    $this->info($notifikasi->kirimPengingat().' pengingat tagihan dikirim.');
})->purpose('Kirim pengingat jatuh tempo iuran ke lonceng warga');

Schedule::command('opbm:ingatkan-tagihan')->dailyAt('08:00')->timezone('Asia/Jakarta')->withoutOverlapping();

Artisan::command('opbm:sinkron-midtrans {--riwayat} {--sandbox} {--terbaru}', function (PembayaranMidtrans $pembayaran) {
    if ($this->option('sandbox') && config('midtrans.is_production')) {
        $this->error('Perintah ini dibatasi untuk Midtrans Sandbox.');

        return 1;
    }

    $tagihan = Iuran::whereNotNull('midtrans_order_id')
        ->when($this->option('terbaru'), fn ($query) => $query->where('updated_at', '>=', now()->subDays(2)))
        ->where(function ($query) {
            $query->where(fn ($query) => $query->whereIn('status', ['BELUM', 'DITOLAK'])->whereNotNull('snap_token'));
            if ($this->option('riwayat')) {
                $query->orWhere(fn ($query) => $query->where('status', 'LUNAS')->whereNull('tgl_bayar'));
            }
        });
    $hasil = ['baru_lunas' => 0, 'waktu_dilengkapi' => 0, 'menunggu' => 0, 'gagal_dikonfirmasi' => 0];

    foreach ($tagihan->lazyById(100) as $iuran) {
        try {
            $status = $pembayaran->sinkronkan($iuran);
            $hasil['baru_lunas'] += (int) ($status === 'LUNAS' && $iuran->status !== 'LUNAS');
            $hasil['waktu_dilengkapi'] += (int) (! $iuran->tgl_bayar && $iuran->fresh()?->tgl_bayar !== null);
            $hasil['menunggu'] += (int) ($status === 'MENUNGGU');
        } catch (Throwable $error) {
            report($error);
            $hasil['gagal_dikonfirmasi']++;
        }
    }

    $this->line(json_encode($hasil, JSON_THROW_ON_ERROR));

    return $hasil['gagal_dikonfirmasi'] > 0 ? 1 : 0;
})->purpose('Cocokkan pembayaran OPBM dengan status resmi Midtrans');

Schedule::command('opbm:sinkron-midtrans --sandbox --terbaru')
    ->everyTwoMinutes()->withoutOverlapping()
    ->when(fn () => ! config('midtrans.is_production') && filled(config('midtrans.server_key')));
