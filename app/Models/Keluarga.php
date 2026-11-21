<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Keluarga extends Model
{
    use HasUuids;

    protected $table = 'keluarga';

    protected $fillable = [
        'rt_id', 'nik_kk', 'nama_kk', 'tipe_keluarga', 'alamat',
        'rw', 'no_hp', 'catatan', 'status',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function anggota()
    {
        return $this->hasMany(AnggotaKeluarga::class);
    }

    public function kepalaKeluarga()
    {
        return $this->hasOne(AnggotaKeluarga::class)->where('peran', 'KEPALA_KELUARGA');
    }

    public function iuran()
    {
        return $this->hasMany(Iuran::class);
    }

    public function setoranSampah()
    {
        return $this->hasMany(SetoranSampah::class);
    }

    public function totalPoin(): int
    {
        return (int) $this->setoranSampah()->sum('poin_didapat');
    }

    public function totalSampah(): float
    {
        return (float) $this->setoranSampah()->sum('berat_kg');
    }

    public function totalDibayar(): float
    {
        return (float) $this->iuran()->where('status', 'LUNAS')->sum('jumlah');
    }

    public function totalBelumDibayar(): float
    {
        return (float) $this->iuran()->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI'])->sum('jumlah');
    }

    public function alamatLengkap(): string
    {
        $parts = array_filter([$this->alamat]);
        if ($this->rt) {
            $parts[] = $this->rt->nama_rt;
            if ($this->rt->nama_rw) $parts[] = $this->rt->nama_rw;
        } else {
            $p = Pengaturan::current();
            if ($p->nama_rt) $parts[] = $p->nama_rt;
            $rw = $this->rw ?: $p->nama_rw;
            if ($rw) $parts[] = $rw;
        }
        return implode(', ', $parts);
    }
}