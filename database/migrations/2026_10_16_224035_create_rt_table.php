<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rt', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('kode_rt', 10)->unique();
            $table->string('nama_rt', 50);
            $table->string('nama_rw', 50)->nullable();
            $table->text('alamat_sekretariat')->nullable();
            $table->string('no_hp', 20)->nullable();

            $table->decimal('iuran_kk', 10, 2)->default(20000);
            $table->decimal('iuran_kos', 10, 2)->default(20000);

            $table->integer('poin_per_kg_plastik')->default(10);
            $table->integer('poin_per_kg_kertas')->default(5);
            $table->integer('poin_per_kg_organik')->default(2);

            $table->boolean('metode_cash_aktif')->default(true);
            $table->boolean('metode_transfer_aktif')->default(true);
            $table->boolean('metode_qris_aktif')->default(true);

            $table->string('bank_nama', 50)->nullable();
            $table->string('bank_no_rekening', 30)->nullable();
            $table->string('bank_atas_nama', 100)->nullable();

            $table->text('qris_image_url')->nullable();
            $table->string('qris_merchant_name', 100)->nullable();

            $table->enum('status', ['AKTIF', 'NONAKTIF'])->default('AKTIF');
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rt');
    }
};