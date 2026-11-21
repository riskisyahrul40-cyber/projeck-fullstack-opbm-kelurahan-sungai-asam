<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            if (!Schema::hasColumn('keluarga', 'rt_id')) {
                $table->foreignUuid('rt_id')->nullable()->after('id')
                      ->constrained('rt')->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            if (Schema::hasColumn('keluarga', 'rt_id')) {
                $table->dropForeign(['rt_id']);
                $table->dropColumn('rt_id');
            }
        });
    }
};