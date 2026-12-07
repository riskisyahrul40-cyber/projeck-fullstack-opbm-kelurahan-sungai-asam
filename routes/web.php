<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboard;
// Auth Controllers
use App\Http\Controllers\Admin\LaporanController as AdminLaporanController;
use App\Http\Controllers\Admin\ProfilController as AdminProfilController;
// Admin Controllers (PAGUYUBAN)
use App\Http\Controllers\Admin\RtController as AdminRtController;
use App\Http\Controllers\Admin\SetoranController as AdminSetoranController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Bendahara\AnggotaController;
// Bendahara Controllers (RT)
use App\Http\Controllers\Bendahara\DashboardController as BendaharaDashboard;
use App\Http\Controllers\Bendahara\IuranController;
use App\Http\Controllers\Bendahara\KasController;
use App\Http\Controllers\Bendahara\KeluargaController;
use App\Http\Controllers\Bendahara\LaporanController as BendaharaLaporanController;
use App\Http\Controllers\Bendahara\NotifikasiController as NotifikasiRtController;
use App\Http\Controllers\Bendahara\OperasionalController;
use App\Http\Controllers\Bendahara\PengaturanController;
use App\Http\Controllers\Bendahara\PengurusController;
use App\Http\Controllers\Bendahara\ProfilController as BendaharaProfilController;
use App\Http\Controllers\Bendahara\RiwayatIuranController;
use App\Http\Controllers\Bendahara\SetoranController as BendaharaSetoranController;
use App\Http\Controllers\Bendahara\SetorPaguyubanController;
// Warga Controllers (Read-Only)
use App\Http\Controllers\LandingController;
use App\Http\Controllers\MidtransController;
use App\Http\Controllers\PengaduanController;
use App\Http\Controllers\Warga\DashboardController as WargaDashboard;
use App\Http\Controllers\Warga\IuranController as WargaIuranController;
use App\Http\Controllers\Warga\LaporanController as WargaLaporanController;
use App\Http\Controllers\Warga\LayananController as WargaLayananController;
use App\Http\Controllers\Warga\NotifikasiController;
// Landing Controller
use App\Http\Controllers\Warga\ProfilController as WargaProfilController;
// ⭐ MIDTRANS CONTROLLER ⭐
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Halaman Publik
|--------------------------------------------------------------------------
*/
Route::get('/', [LandingController::class, 'index'])->name('landing');
Route::get('/help', [LandingController::class, 'help'])->name('help');
Route::get('/dashboard', fn () => redirect('/'))->name('dashboard');

/*
|--------------------------------------------------------------------------
| Auth — guest only
|--------------------------------------------------------------------------
*/
Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [LoginController::class, 'login']);

    Route::get('/register', [RegisterController::class, 'showRegisterForm'])->name('register');
    Route::post('/register/cek-nik', [RegisterController::class, 'cekNik'])->name('register.cekNik');
    Route::post('/register', [RegisterController::class, 'register']);

    Route::get('/forgot-password', [LoginController::class, 'showForgotForm'])->name('password.request');
});

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/
Route::post('/logout', [LoginController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

/*
|--------------------------------------------------------------------------
| PAGUYUBAN (Folder Admin) — role:paguyuban
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:paguyuban'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        Route::get('/dashboard', [AdminDashboard::class, 'index'])->name('dashboard');

        // ═══ Kelola RT ═══
        Route::get('/rt', [AdminRtController::class, 'index'])->name('rt.index');
        Route::get('/rt/create', [AdminRtController::class, 'create'])->name('rt.create');
        Route::post('/rt', [AdminRtController::class, 'store'])->name('rt.store');
        Route::get('/rt/{id}', [AdminRtController::class, 'show'])->name('rt.show');
        Route::get('/rt/{id}/edit', [AdminRtController::class, 'edit'])->name('rt.edit');
        Route::put('/rt/{id}', [AdminRtController::class, 'update'])->name('rt.update');
        Route::delete('/rt/{id}', [AdminRtController::class, 'destroy'])->name('rt.destroy');
        Route::post('/rt/{id}/toggle-status', [AdminRtController::class, 'toggleStatus'])->name('rt.toggleStatus');
        Route::post('/rt/{id}/reset-password', [AdminRtController::class, 'resetPassword'])->name('rt.resetPassword');

        // ═══ Konfirmasi Setoran ═══
        Route::get('/setoran', [AdminSetoranController::class, 'index'])->name('setoran.index');
        Route::get('/setoran/{id}', [AdminSetoranController::class, 'show'])->whereUuid('id')->name('setoran.show');
        Route::get('/setoran/{id}/bukti', [AdminSetoranController::class, 'bukti'])->whereUuid('id')->name('setoran.bukti');
        Route::post('/setoran/{id}/terima', [AdminSetoranController::class, 'terima'])->name('setoran.terima');
        Route::post('/setoran/{id}/tolak', [AdminSetoranController::class, 'tolak'])->name('setoran.tolak');
        Route::post('/setoran/{id}/koreksi', [AdminSetoranController::class, 'koreksi'])->name('setoran.koreksi');
        Route::post('/setoran/{id}/batal', [AdminSetoranController::class, 'batal'])->name('setoran.batal');

        // ═══ Laporan ═══
        Route::get('/laporan', [AdminLaporanController::class, 'index'])->name('laporan.index');
        Route::get('/laporan/export-pdf', [AdminLaporanController::class, 'exportPdf'])->name('laporan.exportPdf');
        Route::get('/laporan/export-excel', [AdminLaporanController::class, 'exportExcel'])->name('laporan.exportExcel');

        // ═══ Profil ═══
        Route::get('/profil', [AdminProfilController::class, 'index'])->name('profil.index');
        Route::put('/profil/update', [AdminProfilController::class, 'updateProfil'])->name('profil.update');
        Route::post('/profil/foto', [AdminProfilController::class, 'updateFoto'])->name('profil.updateFoto');
        Route::delete('/profil/foto', [AdminProfilController::class, 'hapusFoto'])->name('profil.hapusFoto');
        Route::put('/profil/password', [AdminProfilController::class, 'updatePassword'])->name('profil.updatePassword');
    });

/*
|--------------------------------------------------------------------------
| RT / BENDAHARA — role:admin,bendahara,sekretaris,petugas_cash
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:admin,bendahara,sekretaris,petugas_cash'])
    ->prefix('bendahara')
    ->name('bendahara.')
    ->group(function () {

        Route::get('/dashboard', [BendaharaDashboard::class, 'index'])->name('dashboard');
        Route::get('/notifikasi', [NotifikasiRtController::class, 'index'])->name('notifikasi.index');
        Route::post('/notifikasi/{id}/buka', [NotifikasiRtController::class, 'buka'])->whereUuid('id')->name('notifikasi.buka');

        Route::middleware('role:admin,bendahara,sekretaris')->group(function () {
            Route::get('/operasional', [OperasionalController::class, 'index'])->name('operasional.index');
            Route::put('/operasional/jadwal', [OperasionalController::class, 'simpanJadwal'])->name('operasional.jadwal');
            Route::post('/operasional/pengumuman', [OperasionalController::class, 'simpanPengumuman'])->name('operasional.pengumuman.store');
            Route::put('/operasional/pengumuman/{id}', [OperasionalController::class, 'simpanPengumuman'])->whereUuid('id')->name('operasional.pengumuman.update');
            Route::post('/operasional/pengumuman/{id}/arsip', [OperasionalController::class, 'arsipkan'])->whereUuid('id')->name('operasional.pengumuman.arsip');
            Route::get('/pengaduan', [PengaduanController::class, 'index'])->name('pengaduan.index');
            Route::get('/pengaduan/{id}', [PengaduanController::class, 'index'])->whereUuid('id')->name('pengaduan.show');
            Route::put('/pengaduan/{id}', [PengaduanController::class, 'proses'])->whereUuid('id')->name('pengaduan.proses');
        });
        Route::middleware('role:admin,bendahara')->group(function () {
            Route::get('/rekonsiliasi', [OperasionalController::class, 'rekonsiliasi'])->name('rekonsiliasi.index');
            Route::post('/rekonsiliasi/{id}', [OperasionalController::class, 'periksa'])->whereUuid('id')->middleware('throttle:15,1')->name('rekonsiliasi.periksa');
        });

        // ═══ Kelola Keluarga ═══
        Route::get('/keluarga', [KeluargaController::class, 'index'])->name('keluarga.index');
        Route::get('/keluarga/create', [KeluargaController::class, 'create'])->name('keluarga.create');
        Route::post('/keluarga', [KeluargaController::class, 'store'])->name('keluarga.store');
        Route::get('/keluarga/cek-nik', [KeluargaController::class, 'cekNik'])->name('keluarga.cekNik');
        Route::get('/keluarga/{keluarga}', [KeluargaController::class, 'show'])->name('keluarga.show');
        Route::get('/keluarga/{keluarga}/profil', [KeluargaController::class, 'profil'])->name('keluarga.profil');
        Route::get('/keluarga/{keluarga}/edit', [KeluargaController::class, 'edit'])->name('keluarga.edit');
        Route::put('/keluarga/{keluarga}', [KeluargaController::class, 'update'])->name('keluarga.update');
        Route::delete('/keluarga/{keluarga}', [KeluargaController::class, 'destroy'])->name('keluarga.destroy');

        // ═══ Reset Password Warga ═══
        Route::post('/keluarga/{keluarga}/reset-password', [KeluargaController::class, 'resetPassword'])
            ->middleware('role:admin,bendahara')->name('keluarga.resetPassword');

        // ═══ Anggota Keluarga ═══
        Route::post('/keluarga/{keluarga}/anggota', [AnggotaController::class, 'store'])->name('anggota.store');
        Route::put('/anggota/{anggota}', [AnggotaController::class, 'update'])->name('anggota.update');
        Route::delete('/anggota/{anggota}', [AnggotaController::class, 'destroy'])->name('anggota.destroy');

        // ═══ Pengurus ═══
        Route::get('/pengurus', [PengurusController::class, 'index'])->name('pengurus.index');
        Route::get('/pengurus/{id}', [PengurusController::class, 'show'])->whereUuid('id')->name('pengurus.show');

        Route::middleware('role:admin')->group(function () {
            Route::get('/pengurus/create', [PengurusController::class, 'create'])->name('pengurus.create');
            Route::post('/pengurus', [PengurusController::class, 'store'])->name('pengurus.store');
            Route::put('/pengurus/{id}', [PengurusController::class, 'update'])->name('pengurus.update');
            Route::post('/pengurus/{id}/toggle-status', [PengurusController::class, 'toggleStatus'])->name('pengurus.toggleStatus');
            Route::post('/pengurus/{id}/reset-password', [PengurusController::class, 'resetPassword'])->name('pengurus.resetPassword');
            Route::delete('/pengurus/{id}', [PengurusController::class, 'destroy'])->name('pengurus.destroy');
        });

        // ═══ Iuran / Pembayaran ═══
        Route::get('/iuran', [IuranController::class, 'index'])->name('iuran.index');
        Route::get('/iuran/create', [IuranController::class, 'create'])->name('iuran.create');
        Route::get('/iuran/detail/{id}', [IuranController::class, 'show'])->name('iuran.show');
        Route::get('/iuran/{id}/riwayat', [RiwayatIuranController::class, 'show'])->whereUuid('id')->name('iuran.riwayat');
        Route::post('/iuran/{id}/batal', [RiwayatIuranController::class, 'batal'])->whereUuid('id')
            ->middleware('role:admin,bendahara')->name('iuran.batal');
        Route::post('/iuran/update-payment', [IuranController::class, 'updatePayment'])->name('iuran.updatePayment');
        Route::post('/iuran/cash', [IuranController::class, 'storeCash'])->name('iuran.storeCash');
        Route::post('/iuran/manual', [IuranController::class, 'storeManual'])->name('iuran.storeManual');
        Route::post('/iuran/tagihan-massal', [IuranController::class, 'storeTagihanMassal'])->name('iuran.storeTagihanMassal');
        Route::post('/iuran/generate', [IuranController::class, 'generate'])->name('iuran.generate');
        Route::post('/iuran/{iuran}/verifikasi', [IuranController::class, 'verifikasi'])->name('iuran.verifikasi');

        // ═══ BUKU KAS (UANG MASUK & KELUAR) ═══
        Route::get('/kas', [KasController::class, 'index'])->name('kas.index');
        Route::post('/kas', [KasController::class, 'store'])->name('kas.store');
        Route::delete('/kas/{kas}', [KasController::class, 'destroy'])->name('kas.destroy');

        // ═══ Konfirmasi Setoran ═══
        Route::get('/setoran', fn () => redirect()->route('bendahara.iuran.index'))->name('setoran.index');
        Route::post('/setoran', [IuranController::class, 'storeCash'])->name('setoran.store');
        Route::post('/setoran/{id}/verifikasi', [BendaharaSetoranController::class, 'verifikasi'])->name('setoran.verifikasi');

        // ═══ Setor ke Paguyuban ═══
        Route::get('/setor-paguyuban', [SetorPaguyubanController::class, 'index'])->name('setorPaguyuban.index');
        Route::post('/setor-paguyuban', [SetorPaguyubanController::class, 'store'])->name('setorPaguyuban.store');
        Route::get('/setor-paguyuban/{id}', [SetorPaguyubanController::class, 'show'])->name('setorPaguyuban.show');
        Route::post('/setor-paguyuban/{id}/ajukan-ulang', [SetorPaguyubanController::class, 'store'])->whereUuid('id')->name('setorPaguyuban.ajukanUlang');
        Route::get('/setor-paguyuban/{id}/bukti', [SetorPaguyubanController::class, 'bukti'])->whereUuid('id')->name('setorPaguyuban.bukti');

        // ═══ Pengaturan ═══
        Route::get('/pengaturan', [PengaturanController::class, 'index'])->name('pengaturan.index');
        Route::put('/pengaturan/wilayah', [PengaturanController::class, 'updateWilayah'])->name('pengaturan.wilayah');
        Route::put('/pengaturan/iuran', [PengaturanController::class, 'updateIuran'])->name('pengaturan.iuran');
        Route::put('/pengaturan/metode', [PengaturanController::class, 'updateMetode'])->name('pengaturan.metode');
        Route::put('/pengaturan/detail', [PengaturanController::class, 'updateDetail'])->name('pengaturan.detail');

        // ═══ Laporan ═══
        Route::get('/laporan', [BendaharaLaporanController::class, 'index'])->name('laporan.index');

        // ⭐ RUTE LAPORAN KAS (BARU) ⭐
        Route::get('/laporan/kas', [BendaharaLaporanController::class, 'kas'])->name('laporan.kas');
        Route::get('/laporan/kas/export-excel', [BendaharaLaporanController::class, 'exportKasExcel'])->name('laporan.kas.exportExcel');
        Route::get('/laporan/kas/export-word', [BendaharaLaporanController::class, 'exportKasWord'])->name('laporan.kas.exportWord');

        // Export Laporan Iuran (Lama)
        Route::get('/laporan/export-pdf', [BendaharaLaporanController::class, 'exportPdf'])->name('laporan.exportPdf');
        Route::get('/laporan/export-excel', [BendaharaLaporanController::class, 'exportExcel'])->name('laporan.exportExcel');

        // ═══ Profil ═══
        Route::get('/profil', [BendaharaProfilController::class, 'index'])->name('profil.index');
        Route::put('/profil/update', [BendaharaProfilController::class, 'updateProfil'])->name('profil.update');
        Route::post('/profil/foto', [BendaharaProfilController::class, 'updateFoto'])->name('profil.updateFoto');
        Route::delete('/profil/foto', [BendaharaProfilController::class, 'hapusFoto'])->name('profil.hapusFoto');
        Route::put('/profil/password', [BendaharaProfilController::class, 'updatePassword'])->name('profil.updatePassword');
    });

/*
|--------------------------------------------------------------------------
| WARGA — Read-Only
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:warga'])
    ->prefix('warga')
    ->name('warga.')
    ->group(function () {
        Route::get('/dashboard', [WargaDashboard::class, 'index'])->name('dashboard');
        Route::get('/pengaduan', [PengaduanController::class, 'index'])->name('pengaduan.index');
        Route::post('/pengaduan', [PengaduanController::class, 'simpan'])->middleware('throttle:10,1')->name('pengaduan.simpan');
        Route::get('/notifikasi', [NotifikasiController::class, 'index'])->name('notifikasi.index');
        Route::post('/notifikasi/{id}/buka', [NotifikasiController::class, 'buka'])->whereUuid('id')->name('notifikasi.buka');

        // ═══ Iuran ═══
        Route::get('/iuran', [WargaIuranController::class, 'index'])->name('iuran.index');
        Route::get('/iuran/{id}/kuitansi', [WargaIuranController::class, 'kuitansi'])->whereUuid('id')->name('iuran.kuitansi');
        Route::post('/iuran/{iuran}/bayar', [WargaIuranController::class, 'bayar'])->name('iuran.bayar');

        // ═══ Laporan ═══
        Route::get('/laporan', [WargaLaporanController::class, 'index'])->name('laporan.index');
        Route::get('/laporan/export-pdf', [WargaLaporanController::class, 'exportPdf'])->name('laporan.exportPdf');
        Route::get('/laporan/export-excel', [WargaLaporanController::class, 'exportExcel'])->name('laporan.exportExcel');
        Route::get('/laporan/cetak', [WargaLaporanController::class, 'cetak'])->name('laporan.cetak');

        // ═══ Layanan ═══
        Route::prefix('layanan')->name('layanan.')->group(function () {
            Route::get('/jadwal', [WargaLayananController::class, 'jadwal'])->name('jadwal');
            Route::get('/panduan', [WargaLayananController::class, 'panduan'])->name('panduan');
            Route::get('/kontak', [WargaLayananController::class, 'kontak'])->name('kontak');
            Route::get('/pengumuman', [WargaLayananController::class, 'pengumuman'])->name('pengumuman');
            Route::get('/pengumuman/{id}/undangan', [WargaLayananController::class, 'undangan'])->whereUuid('id')->name('pengumuman.undangan');
            Route::get('/faq', [WargaLayananController::class, 'faq'])->name('faq');

            // ⭐ TAMBAHAN BARU: Rute Syarat Surat
            Route::get('/surat', [WargaLayananController::class, 'surat'])->name('surat');
        });

        // ═══ Profil ═══
        Route::get('/profil', [WargaProfilController::class, 'index'])->name('profil.index');
        Route::put('/profil/update', [WargaProfilController::class, 'updateProfil'])->name('profil.update');
        Route::put('/profil/password', [WargaProfilController::class, 'updatePassword'])->name('profil.password');
        Route::post('/profil/foto', [WargaProfilController::class, 'updateFoto'])->name('profil.foto');
    });

/*
|--------------------------------------------------------------------------
| MIDTRANS ROUTES
|--------------------------------------------------------------------------
*/
// Route untuk membuat token pembayaran (Hanya bisa diakses jika sudah login)
Route::middleware(['auth'])->group(function () {
    Route::post('/midtrans/create-transaction', [MidtransController::class, 'createTransaction'])->name('midtrans.create');
    Route::post('/midtrans/status', [MidtransController::class, 'status'])->middleware('throttle:30,1')->name('midtrans.status');
});

// Route Webhook (Diletakkan di luar auth karena yang mengakses adalah server Midtrans)
Route::post('/midtrans/webhook', [MidtransController::class, 'webhookHandler']);
