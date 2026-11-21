<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('setoran_sampah', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('keluarga_id')->constrained('keluarga');
            $table->foreignUuid('penyetor_id')
                  ->constrained('anggota_keluarga');
            $table->decimal('berat_kg', 6, 2);
            $table->enum('jenis', ['PLASTIK', 'KERTAS', 'ORGANIK', 'LOGAM', 'LAINNYA']);
            $table->integer('poin_didapat');
            $table->foreignUuid('operator_id')->nullable()
                  ->constrained('users')->nullOnDelete();
            $table->timestamp('tgl_setor')->useCurrent();
            $table->timestamps();

            $table->index('tgl_setor');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('setoran_sampah');
    }
};