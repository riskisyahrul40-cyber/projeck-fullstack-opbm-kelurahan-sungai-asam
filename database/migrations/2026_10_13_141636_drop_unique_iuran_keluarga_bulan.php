<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            // Drop foreign key dulu (kalau ada)
            try {
                $table->dropForeign(['keluarga_id']);
            } catch (\Throwable $e) {
                // Skip kalau tidak ada
            }
        });

        Schema::table('iuran', function (Blueprint $table) {
            // Drop unique lama
            try {
                $table->dropUnique('iuran_keluarga_id_bulan_unique');
            } catch (\Throwable $e) {
                // Skip kalau tidak ada
            }
        });

        Schema::table('iuran', function (Blueprint $table) {
            // Buat ulang foreign key (tanpa unique)
            try {
                $table->foreign('keluarga_id')
                      ->references('id')
                      ->on('keluarga')
                      ->onDelete('cascade');
            } catch (\Throwable $e) {
                // Skip kalau sudah ada
            }
        });
    }

    public function down(): void
    {
        // Reverse
        Schema::table('iuran', function (Blueprint $table) {
            try {
                $table->dropForeign(['keluarga_id']);
            } catch (\Throwable $e) {}
        });

        Schema::table('iuran', function (Blueprint $table) {
            $table->unique(['keluarga_id', 'bulan']);
        });

        Schema::table('iuran', function (Blueprint $table) {
            $table->foreign('keluarga_id')
                  ->references('id')
                  ->on('keluarga');
        });
    }
};