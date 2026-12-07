<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aktivitas_setoran_rt', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('setoran_rt_id')->constrained('setoran_rt')->restrictOnDelete();
            $table->uuid('pengguna_id')->nullable();
            $table->string('nama_pengguna')->nullable();
            $table->string('aksi', 32);
            $table->text('alasan')->nullable();
            $table->json('sebelum')->nullable();
            $table->json('sesudah');
            $table->timestamp('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aktivitas_setoran_rt');
    }
};
