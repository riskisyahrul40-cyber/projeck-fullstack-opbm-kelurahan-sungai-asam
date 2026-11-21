<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Pengumuman extends Model
{
    use HasUuids;

    protected $table = 'pengumuman';

    protected $fillable = [
        'rt_id', 'judul', 'isi', 'kategori', 'dibuat_oleh',
        'tgl_publish', 'tgl_kadaluarsa', 'is_penting', 'status',
    ];

    protected $casts = [
        'tgl_publish' => 'datetime',
        'tgl_kadaluarsa' => 'datetime',
        'is_penting' => 'boolean',
    ];

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function dibuatOleh()
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    public function labelKategori(): string
    {
        return match ($this->kategori) {
            'UMUM' => 'Umum',
            'RAPAT' => 'Rapat',
            'KEGIATAN' => 'Kegiatan',
            'KERJA_BAKTI' => 'Kerja Bakti',
            'PENTING' => 'Penting',
            default => 'Umum',
        };
    }

    public function iconKategori(): string
    {
        return match ($this->kategori) {
            'UMUM' => '📢',
            'RAPAT' => '👥',
            'KEGIATAN' => '🎉',
            'KERJA_BAKTI' => '🧹',
            'PENTING' => '⚠️',
            default => '📢',
        };
    }
}