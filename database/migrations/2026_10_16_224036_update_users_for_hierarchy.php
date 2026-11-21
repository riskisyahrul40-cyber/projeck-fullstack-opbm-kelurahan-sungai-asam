<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'kode_akun')) {
                $table->string('kode_akun', 30)->nullable()->unique()->after('id');
            }
            if (!Schema::hasColumn('users', 'rt_id')) {
                $table->foreignUuid('rt_id')->nullable()->after('anggota_id')
                      ->constrained('rt')->nullOnDelete();
            }
            if (!Schema::hasColumn('users', 'jabatan')) {
                $table->string('jabatan', 50)->nullable()->after('role');
            }
            if (!Schema::hasColumn('users', 'dibuat_oleh')) {
                $table->uuid('dibuat_oleh')->nullable()->after('jabatan');
            }
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM(
                'paguyuban', 'admin', 'bendahara', 'sekretaris', 'petugas_cash', 'warga'
            ) DEFAULT 'warga'");
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'rt_id')) {
                $table->dropForeign(['rt_id']);
            }
            $table->dropColumn(['kode_akun', 'rt_id', 'jabatan', 'dibuat_oleh']);
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('warga','bendahara','admin') DEFAULT 'warga'");
        }
    }
};