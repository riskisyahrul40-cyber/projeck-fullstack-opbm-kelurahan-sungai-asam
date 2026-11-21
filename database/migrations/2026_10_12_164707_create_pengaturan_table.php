<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengaturan', function (Blueprint $table) {
            $table->integer('id')->primary()->default(1);

            // Info wilayah
            $table->string('nama_rt', 100)->default('RT 03');
            $table->string('nama_rw', 100)->nullable();
            $table->text('alamat_sekretariat')->nullable();

            // Iuran (default 20rb)
            $table->decimal('iuran_kk', 10, 2)->default(20000);
            $table->decimal('iuran_kos', 10, 2)->default(20000);

            // Poin sampah
            $table->integer('poin_per_kg_plastik')->default(10);
            $table->integer('poin_per_kg_kertas')->default(5);
            $table->integer('poin_per_kg_organik')->default(2);

            // Metode bayar
            $table->boolean('metode_cash_aktif')->default(true);
            $table->boolean('metode_transfer_aktif')->default(true);
            $table->boolean('metode_qris_aktif')->default(true);

            // Detail transfer
            $table->string('bank_nama', 50)->nullable();
            $table->string('bank_no_rekening', 30)->nullable();
            $table->string('bank_atas_nama', 100)->nullable();

            // Detail QRIS
            $table->text('qris_image_url')->nullable();
            $table->string('qris_merchant_name', 100)->nullable();

            $table->timestamps();
        });

        // Pastikan cuma 1 baris
        DB::statement('ALTER TABLE pengaturan ADD CONSTRAINT single_row CHECK (id = 1)');
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan');
    }
};