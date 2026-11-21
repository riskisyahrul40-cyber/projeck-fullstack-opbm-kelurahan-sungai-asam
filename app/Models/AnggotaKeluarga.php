<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class AnggotaKeluarga extends Model
{
    use HasUuids;

    protected $table = 'anggota_keluarga';

    protected $fillable = [
        'keluarga_id', 'nik', 'nama', 'hubungan', 'peran',
        'tgl_lahir', 'status',
    ];

    protected $casts = [
        'tgl_lahir' => 'date',
    ];

    public function keluarga()
    {
        return $this->belongsTo(Keluarga::class);
    }

    public function user()
    {
        return $this->hasOne(User::class, 'anggota_id');
    }

    public function setoranSampah()
    {
        return $this->hasMany(SetoranSampah::class, 'penyetor_id');
    }

    /**
     * Cek apakah ini Kepala Keluarga / Pemilik Kos
     */
    public function isKepalaKeluarga(): bool
    {
        return $this->peran === 'KEPALA_KELUARGA';
    }

    /**
     * Label peran untuk tampilan
     */
    public function labelPeran(): string
    {
        if ($this->peran === 'KEPALA_KELUARGA') {
            return $this->keluarga->tipe_keluarga === 'RUMAH_KOS'
                ? 'Pemilik Kos'
                : 'Kepala Keluarga';
        }
        if ($this->peran === 'ANAK_KOS') {
            return 'Anak Kos';
        }
        return 'Anggota Keluarga';
    }
}