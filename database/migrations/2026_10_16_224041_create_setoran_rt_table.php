<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('setoran_rt', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('rt_id')->constrained('rt')->cascadeOnDelete();
            $table->date('bulan');

            $table->decimal('total_cash', 15, 2)->default(0);
            $table->decimal('total_transfer', 15, 2)->default(0);
            $table->decimal('total_qris', 15, 2)->default(0);
            $table->decimal('total_disetor', 15, 2)->default(0);
            $table->integer('jumlah_kk_bayar')->default(0);

            $table->decimal('nominal_aktual', 15, 2)->nullable();
            $table->decimal('selisih', 15, 2)->nullable();

            $table->enum('status', ['MENUNGGU', 'DITERIMA', 'DITOLAK'])->default('MENUNGGU');
            $table->text('catatan_rt')->nullable();
            $table->text('catatan_paguyuban')->nullable();

            $table->string('bukti_setoran', 255)->nullable();
            $table->timestamp('tgl_setor')->nullable();
            $table->timestamp('tgl_konfirmasi')->nullable();
            $table->foreignUuid('dikonfirmasi_oleh')->nullable()
                  ->constrained('users')->nullOnDelete();

            $table->timestamps();

            $table->unique(['rt_id', 'bulan']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('setoran_rt');
    }
};