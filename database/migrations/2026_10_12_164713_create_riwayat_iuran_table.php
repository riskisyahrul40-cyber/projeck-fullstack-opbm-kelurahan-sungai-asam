<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_iuran', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->decimal('iuran_kk_lama', 10, 2)->nullable();
            $table->decimal('iuran_kk_baru', 10, 2)->nullable();
            $table->decimal('iuran_kos_lama', 10, 2)->nullable();
            $table->decimal('iuran_kos_baru', 10, 2)->nullable();
            $table->foreignUuid('diubah_oleh')->nullable()
                  ->constrained('users')->nullOnDelete();
            $table->text('alasan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_iuran');
    }
};