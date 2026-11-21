<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule; // ⭐ Tambahkan ini

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ⭐ DAFTARKAN JADWAL OTOMATIS DI SINI
// Perintah ini akan berjalan otomatis setiap tanggal 1 pukul 00:00 (tengah malam)
Schedule::command('opbm:generate-tagihan')->monthlyOn(1, '00:00');