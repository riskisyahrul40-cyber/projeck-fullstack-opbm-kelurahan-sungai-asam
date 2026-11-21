<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('keluarga', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->char('nik_kk', 16)->unique();
            $table->string('nama_kk', 100);
            $table->enum('tipe_keluarga', ['BIASA', 'RUMAH_KOS'])->default('BIASA');
            $table->text('alamat')->nullable();
            $table->string('rw', 10)->nullable();
            $table->string('no_hp', 15)->nullable();
            $table->enum('status', ['AKTIF', 'NONAKTIF'])->default('AKTIF');
            $table->timestamps();

            $table->index('nik_kk');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('keluarga');
    }
};