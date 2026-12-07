<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Pengumuman extends Model
{
    use HasUuids;

    protected $table = 'pengumuman';

    protected $fillable = [
        'rt_id', 'judul', 'isi', 'kategori', 'dibuat_oleh',
        'tgl_publish', 'tgl_kadaluarsa', 'is_penting', 'status',
        'nama_undangan', 'tanggal_kegiatan',
    ];

    protected $hidden = ['undangan_path'];

    protected $casts = [
        'tgl_publish' => 'datetime',
        'tgl_kadaluarsa' => 'datetime',
        'is_penting' => 'boolean',
        'tanggal_kegiatan' => 'date:Y-m-d',
    ];

    public function scopeTerbitUntuk(Builder $query, ?string $rtId): Builder
    {
        return $query->whereNotNull('rt_id')->where('rt_id', $rtId)
            ->where('status', 'AKTIF')->where('tgl_publish', '<=', now())
            ->where(fn (Builder $query) => $query->whereNull('tgl_kadaluarsa')->orWhere('tgl_kadaluarsa', '>', now()));
    }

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
