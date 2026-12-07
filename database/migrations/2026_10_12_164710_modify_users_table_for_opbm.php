<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['email']);
        });

        Schema::table('users', function (Blueprint $table) {
            // Hapus kolom default Laravel yang tidak dipakai
            $table->dropColumn(['name', 'email', 'email_verified_at']);
        });

        Schema::table('users', function (Blueprint $table) {
            // Tambah kolom baru
            $table->foreignUuid('anggota_id')
                ->nullable()
                ->unique()
                ->after('id')
                ->constrained('anggota_keluarga')
                ->cascadeOnDelete();
            $table->string('no_hp', 15)->nullable()->unique()->after('password');
            $table->enum('role', ['warga', 'bendahara', 'admin'])
                ->default('warga')
                ->after('no_hp');
            $table->enum('status', ['AKTIF', 'NONAKTIF'])
                ->default('AKTIF')
                ->after('role');
            $table->integer('failed_attempts')->default(0)->after('status');
            $table->timestamp('locked_until')->nullable()->after('failed_attempts');

            $table->index('role');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['anggota_id']);
            $table->dropColumn([
                'anggota_id', 'no_hp', 'role', 'status',
                'failed_attempts', 'locked_until',
            ]);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('name')->after('id');
            $table->string('email')->unique()->after('name');
            $table->timestamp('email_verified_at')->nullable()->after('email');
        });
    }
};
