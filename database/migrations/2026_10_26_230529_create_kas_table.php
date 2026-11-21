<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kas', function (Blueprint $table) {
            $table->id();
            
            // UBAH BARIS INI (Hapus constrained-nya)
            $table->uuid('rt_id'); 

            $table->date('tanggal');
            $table->enum('tipe', ['MASUK', 'KELUAR']);
            $table->decimal('jumlah', 15, 2);
            $table->string('keterangan');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kas');
    }
};