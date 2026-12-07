<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            $table->string('referensi_penerbitan', 32)->nullable();
            $table->unique(['keluarga_id', 'referensi_penerbitan'], 'iuran_keluarga_referensi_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('iuran', function (Blueprint $table) {
            $table->dropUnique('iuran_keluarga_referensi_unique');
            $table->dropColumn('referensi_penerbitan');
        });
    }
};
