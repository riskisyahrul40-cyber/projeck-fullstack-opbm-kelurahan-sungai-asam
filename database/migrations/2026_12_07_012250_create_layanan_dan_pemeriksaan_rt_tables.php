<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jadwal_rt', function (Blueprint $table) {
            $table->foreignUuid('rt_id')->primary()->constrained('rt')->cascadeOnDelete();
            $table->json('hari');
            $table->timestamps();
        });

        Schema::create('pengaduan_warga', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('rt_id')->constrained('rt')->cascadeOnDelete();
            $table->foreignUuid('warga_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('nama_warga');
            $table->string('kategori', 32);
            $table->string('judul', 150);
            $table->text('isi');
            $table->string('status', 24)->default('DITERIMA');
            $table->json('riwayat');
            $table->timestamps();
            $table->index(['rt_id', 'status']);
        });

        Schema::create('pemeriksaan_midtrans', function (Blueprint $table) {
            $table->foreignUuid('iuran_id')->primary()->constrained('iuran')->cascadeOnDelete();
            $table->string('order_id');
            $table->string('hasil', 24);
            $table->decimal('nominal_midtrans', 13, 2)->nullable();
            $table->string('pemeriksa');
            $table->timestamp('diperiksa_pada');
        });

        Schema::create('arsip_laporan', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('cakupan', 36);
            $table->date('bulan');
            $table->unsignedInteger('versi');
            $table->string('pdf');
            $table->string('pdf_ttd')->nullable();
            $table->string('dibuat_oleh');
            $table->text('alasan');
            $table->timestamp('dibuat_pada');
            $table->string('diunggah_oleh')->nullable();
            $table->timestamp('diunggah_pada')->nullable();
            $table->unique(['cakupan', 'bulan', 'versi']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('arsip_laporan');
        Schema::dropIfExists('pemeriksaan_midtrans');
        Schema::dropIfExists('pengaduan_warga');
        Schema::dropIfExists('jadwal_rt');
    }
};
