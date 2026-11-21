<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iuran', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('keluarga_id')->constrained('keluarga');
            $table->date('bulan')->comment('Contoh: 2026-03-01');
            $table->decimal('jumlah', 10, 2)->comment('Snapshot saat tagihan dibuat');
            $table->enum('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'LUNAS', 'DITOLAK'])
                  ->default('BELUM');
            $table->enum('metode', ['CASH', 'TRANSFER', 'QRIS'])->nullable();

            // Bukti bayar
            $table->text('bukti_bayar_url')->nullable();
            $table->timestamp('tgl_upload_bukti')->nullable();
            $table->timestamp('tgl_bayar')->nullable();

            // Verifikasi
            $table->foreignUuid('diverifikasi_oleh')->nullable()
                  ->constrained('users')->nullOnDelete();
            $table->timestamp('tgl_verifikasi')->nullable();
            $table->text('catatan_verifikasi')->nullable();

            // Pencatat (untuk cash)
            $table->foreignUuid('dicatat_oleh')->nullable()
                  ->constrained('users')->nullOnDelete();

            $table->timestamps();

            $table->unique(['keluarga_id', 'bulan']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iuran');
    }
};