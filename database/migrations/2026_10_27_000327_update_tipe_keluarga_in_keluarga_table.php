<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->enum('tipe_keluarga', ['BIASA', 'RUMAH_KOS', 'PELAKU_USAHA'])->default('BIASA')->change();
        });
    }

    public function down(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->enum('tipe_keluarga', ['BIASA', 'RUMAH_KOS'])->default('BIASA')->change();
        });
    }
};
