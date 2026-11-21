<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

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