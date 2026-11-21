<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengumuman', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('judul', 200);
            $table->text('isi');
            $table->enum('kategori', ['UMUM', 'RAPAT', 'KEGIATAN', 'KERJA_BAKTI', 'PENTING'])
                  ->default('UMUM');
            $table->foreignUuid('dibuat_oleh')->nullable()
                  ->constrained('users')->nullOnDelete();
            $table->timestamp('tgl_publish')->useCurrent();
            $table->timestamp('tgl_kadaluarsa')->nullable();
            $table->boolean('is_penting')->default(false);
            $table->enum('status', ['AKTIF', 'ARSIP'])->default('AKTIF');
            $table->timestamps();

            $table->index('status');
            $table->index('tgl_publish');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengumuman');
    }
};