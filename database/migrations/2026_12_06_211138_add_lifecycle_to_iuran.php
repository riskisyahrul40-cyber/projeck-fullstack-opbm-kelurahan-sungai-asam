<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            $table->date('jatuh_tempo')->nullable();
            $table->timestamp('dibatalkan_pada')->nullable();
            $table->uuid('dibatalkan_oleh')->nullable();
            $table->text('alasan_pembatalan')->nullable();
            $table->index(['status', 'jatuh_tempo']);
        });

        Schema::create('aktivitas_iuran', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('iuran_id')->constrained('iuran')->restrictOnDelete();
            $table->uuid('pengguna_id')->nullable();
            $table->string('nama_pengguna')->nullable();
            $table->string('aksi', 32);
            $table->json('sebelum')->nullable();
            $table->json('sesudah');
            $table->text('alasan')->nullable();
            $table->timestamps();
        });

        Schema::create('pengingat_iuran', function (Blueprint $table) {
            $table->foreignUuid('iuran_id')->constrained('iuran')->cascadeOnDelete();
            $table->date('jatuh_tempo');
            $table->string('jenis', 32);
            $table->timestamp('dikirim_pada');
            $table->primary(['iuran_id', 'jatuh_tempo', 'jenis']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengingat_iuran');
        Schema::dropIfExists('aktivitas_iuran');

        Schema::table('iuran', function (Blueprint $table) {
            $table->dropIndex(['status', 'jatuh_tempo']);
            $table->dropColumn(['jatuh_tempo', 'dibatalkan_pada', 'dibatalkan_oleh', 'alasan_pembatalan']);
        });
    }
};
