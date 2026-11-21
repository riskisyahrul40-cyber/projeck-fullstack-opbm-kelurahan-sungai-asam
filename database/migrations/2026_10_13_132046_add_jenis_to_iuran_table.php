<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            // Tambah kolom baru (tanpa sentuh unique constraint lama)
            if (!Schema::hasColumn('iuran', 'jenis')) {
                $table->string('jenis', 50)->default('IURAN_SAMPAH')->after('keluarga_id');
            }
            if (!Schema::hasColumn('iuran', 'judul')) {
                $table->string('judul', 150)->nullable()->after('jenis');
            }
            if (!Schema::hasColumn('iuran', 'keterangan')) {
                $table->text('keterangan')->nullable()->after('judul');
            }
        });
    }

    public function down(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            if (Schema::hasColumn('iuran', 'keterangan')) {
                $table->dropColumn('keterangan');
            }
            if (Schema::hasColumn('iuran', 'judul')) {
                $table->dropColumn('judul');
            }
            if (Schema::hasColumn('iuran', 'jenis')) {
                $table->dropColumn('jenis');
            }
        });
    }
};