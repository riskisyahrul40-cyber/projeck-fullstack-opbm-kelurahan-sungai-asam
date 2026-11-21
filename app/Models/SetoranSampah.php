<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class SetoranSampah extends Model
{
    use HasUuids;

    protected $table = 'setoran_sampah';

    protected $fillable = [
        'rt_id', 'keluarga_id', 'penyetor_id', 'berat_kg',
        'jenis', 'poin_didapat', 'operator_id', 'tgl_setor',
    ];

    protected $casts = [
        'berat_kg' => 'decimal:2',
        'poin_didapat' => 'integer',
        'tgl_setor' => 'datetime',
    ];

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function keluarga()
    {
        return $this->belongsTo(Keluarga::class);
    }

    public function penyetor()
    {
        return $this->belongsTo(AnggotaKeluarga::class, 'penyetor_id');
    }

    public function operator()
    {
        return $this->belongsTo(User::class, 'operator_id');
    }

    public function labelJenis(): string
    {
        return match ($this->jenis) {
            'PLASTIK' => 'Plastik',
            'KERTAS' => 'Kertas',
            'ORGANIK' => 'Organik',
            'LOGAM' => 'Logam',
            'LAINNYA' => 'Lainnya',
            default => 'Lainnya',
        };
    }

    public function iconJenis(): string
    {
        return match ($this->jenis) {
            'PLASTIK' => '🥤',
            'KERTAS' => '📄',
            'ORGANIK' => '🍃',
            'LOGAM' => '🔩',
            'LAINNYA' => '📦',
            default => '📦',
        };
    }
}