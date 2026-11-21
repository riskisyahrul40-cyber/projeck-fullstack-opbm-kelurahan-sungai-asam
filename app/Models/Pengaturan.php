<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $fillable = [
        'nama_rt', 'nama_rw', 'alamat_sekretariat',
        'iuran_kk', 'iuran_kos',
        'poin_per_kg_plastik', 'poin_per_kg_kertas', 'poin_per_kg_organik',
        'metode_cash_aktif', 'metode_transfer_aktif', 'metode_qris_aktif',
        'bank_nama', 'bank_no_rekening', 'bank_atas_nama',
        'qris_image_url', 'qris_merchant_name',
    ];

    protected $casts = [
        'metode_cash_aktif' => 'boolean',
        'metode_transfer_aktif' => 'boolean',
        'metode_qris_aktif' => 'boolean',
        'iuran_kk' => 'decimal:2',
        'iuran_kos' => 'decimal:2',
    ];

    /**
     * Selalu ambil baris pertama (id = 1)
     */
    public static function current(): self
    {
        return static::firstOrCreate(['id' => 1]);
    }

    /**
     * Format wilayah: "RT 03 / RW 05" atau "RT 03"
     */
    public function wilayah(): string
    {
        return $this->nama_rw
            ? "{$this->nama_rt} / {$this->nama_rw}"
            : $this->nama_rt;
    }
}