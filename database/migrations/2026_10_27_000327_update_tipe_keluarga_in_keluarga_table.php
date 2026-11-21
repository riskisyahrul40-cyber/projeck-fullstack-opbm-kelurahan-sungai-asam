<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Mengubah tipe data menjadi ENUM dengan tambahan PELAKU_USAHA
        DB::statement("ALTER TABLE keluarga MODIFY COLUMN tipe_keluarga ENUM('BIASA', 'RUMAH_KOS', 'PELAKU_USAHA') DEFAULT 'BIASA'");
    }

    public function down(): void
    {
        // Mengembalikan ke pengaturan semula jika di-rollback
        DB::statement("ALTER TABLE keluarga MODIFY COLUMN tipe_keluarga ENUM('BIASA', 'RUMAH_KOS') DEFAULT 'BIASA'");
    }
};