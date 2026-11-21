<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Rt extends Model
{
    use HasUuids;

    protected $table = 'rt';

    protected $fillable = [
        'kode_rt', 'nama_rt', 'nama_rw', 'alamat_sekretariat', 'no_hp',
        'iuran_kk', 'iuran_kos',
        'poin_per_kg_plastik', 'poin_per_kg_kertas', 'poin_per_kg_organik',
        'metode_cash_aktif', 'metode_transfer_aktif', 'metode_qris_aktif',
        'bank_nama', 'bank_no_rekening', 'bank_atas_nama',
        'qris_image_url', 'qris_merchant_name',
        'status',
    ];

    protected $casts = [
        'iuran_kk' => 'decimal:2',
        'iuran_kos' => 'decimal:2',
        'metode_cash_aktif' => 'boolean',
        'metode_transfer_aktif' => 'boolean',
        'metode_qris_aktif' => 'boolean',
    ];

    public function users() { return $this->hasMany(User::class); }
    public function keluarga() { return $this->hasMany(Keluarga::class); }
    public function iuran() { return $this->hasMany(Iuran::class); }
    public function setoranSampah() { return $this->hasMany(SetoranSampah::class); }
    public function pengumuman() { return $this->hasMany(Pengumuman::class); }
    public function setoranRt() { return $this->hasMany(SetoranRt::class); }
    public function ketua() { return $this->hasOne(User::class)->where('role', 'admin'); }
    public function bendahara() { return $this->hasOne(User::class)->where('role', 'bendahara'); }
    public function sekretaris() { return $this->hasOne(User::class)->where('role', 'sekretaris'); }
    public function petugasCash() { return $this->hasMany(User::class)->where('role', 'petugas_cash'); }

    public function wilayah(): string
    {
        $parts = [$this->nama_rt];
        if ($this->nama_rw) $parts[] = $this->nama_rw;
        return implode(' / ', $parts);
    }
}