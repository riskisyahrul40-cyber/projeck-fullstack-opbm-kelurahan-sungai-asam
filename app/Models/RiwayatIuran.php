<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class RiwayatIuran extends Model
{
    use HasUuids;

    protected $table = 'riwayat_iuran';

    protected $fillable = [
        'iuran_kk_lama', 'iuran_kk_baru',
        'iuran_kos_lama', 'iuran_kos_baru',
        'diubah_oleh', 'alasan',
    ];

    protected $casts = [
        'iuran_kk_lama' => 'decimal:2',
        'iuran_kk_baru' => 'decimal:2',
        'iuran_kos_lama' => 'decimal:2',
        'iuran_kos_baru' => 'decimal:2',
    ];

    public function diubahOleh()
    {
        return $this->belongsTo(User::class, 'diubah_oleh');
    }
}