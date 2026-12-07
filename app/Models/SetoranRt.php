<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class SetoranRt extends Model
{
    use HasUuids;

    protected $table = 'setoran_rt';

    protected $fillable = [
        'rt_id', 'bulan',
        'total_cash', 'total_transfer', 'total_qris', 'total_disetor',
        'jumlah_kk_bayar',
        'nominal_aktual', 'selisih',
        'status', 'catatan_rt', 'catatan_paguyuban',
        'bukti_setoran', 'tgl_setor', 'tgl_konfirmasi', 'dikonfirmasi_oleh',
    ];

    protected $casts = [
        'bulan' => 'date',
        'total_cash' => 'decimal:2',
        'total_transfer' => 'decimal:2',
        'total_qris' => 'decimal:2',
        'total_disetor' => 'decimal:2',
        'nominal_aktual' => 'decimal:2',
        'selisih' => 'decimal:2',
        'tgl_setor' => 'datetime',
        'tgl_konfirmasi' => 'datetime',
    ];

    public function scopePeriode(Builder $query, CarbonInterface $bulan): Builder
    {
        return $query->where('bulan', '>=', $bulan->copy()->startOfMonth()->toDateString())
            ->where('bulan', '<', $bulan->copy()->startOfMonth()->addMonth()->toDateString());
    }

    public function scopeJumlahDiterima(Builder $query): float
    {
        return (float) $query->where('status', 'DITERIMA')
            ->sum(DB::raw('COALESCE(nominal_aktual, total_disetor)'));
    }

    public function nominalDiterima(): ?float
    {
        return $this->status === 'DITERIMA' ? (float) ($this->nominal_aktual ?? $this->total_disetor) : null;
    }

    public function versi(): string
    {
        return hash('sha256', json_encode($this->only([
            'id', 'status', 'total_disetor', 'nominal_aktual', 'bukti_setoran',
            'catatan_rt', 'catatan_paguyuban', 'tgl_setor', 'tgl_konfirmasi',
        ]), JSON_THROW_ON_ERROR));
    }

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function dikonfirmasiOleh()
    {
        return $this->belongsTo(User::class, 'dikonfirmasi_oleh');
    }

    public function bulanLabel(): string
    {
        return $this->bulan->translatedFormat('F Y');
    }
}
