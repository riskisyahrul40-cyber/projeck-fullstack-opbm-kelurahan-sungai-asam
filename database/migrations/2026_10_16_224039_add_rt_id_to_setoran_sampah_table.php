<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('setoran_sampah', function (Blueprint $table) {
            if (!Schema::hasColumn('setoran_sampah', 'rt_id')) {
                $table->foreignUuid('rt_id')->nullable()->after('id')
                      ->constrained('rt')->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('setoran_sampah', function (Blueprint $table) {
            if (Schema::hasColumn('setoran_sampah', 'rt_id')) {
                $table->dropForeign(['rt_id']);
                $table->dropColumn('rt_id');
            }
        });
    }
};