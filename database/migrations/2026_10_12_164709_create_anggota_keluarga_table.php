<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('anggota_keluarga', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('keluarga_id')
                  ->constrained('keluarga')
                  ->cascadeOnDelete();
            $table->char('nik', 16)->unique();
            $table->string('nama', 100);
            $table->enum('hubungan', [
                'KEPALA_KELUARGA', 'PEMILIK_KOS',
                'ISTRI', 'ANAK', 'ORANG_TUA', 'FAMILI_LAIN', 'ANAK_KOS'
            ]);
            $table->enum('peran', ['KEPALA_KELUARGA', 'ANGGOTA', 'ANAK_KOS'])
                  ->default('ANGGOTA');
            $table->date('tgl_lahir')->nullable();
            $table->enum('status', ['AKTIF', 'NONAKTIF'])->default('AKTIF');
            $table->timestamps();

            $table->index('nik');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('anggota_keluarga');
    }
};