<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Iuran extends Model
{
    use HasUuids;

    protected $table = 'iuran';

    protected $fillable = [
        'rt_id', 'keluarga_id', 'jenis', 'judul', 'keterangan',
        'bulan', 'jumlah', 'status', 'metode',
        'bukti_bayar_url', 'tgl_upload_bukti', 'tgl_bayar',
        'diverifikasi_oleh', 'tgl_verifikasi', 'catatan_verifikasi',
        'payment_ref', 'dicatat_oleh',
        
        // ⭐ TAMBAHAN UNTUK MIDTRANS ⭐
        'midtrans_order_id', 
        'snap_token', 
        'payment_type',
    ];

    protected $casts = [
        'bulan' => 'date',
        'jumlah' => 'decimal:2',
        'tgl_upload_bukti' => 'datetime',
        'tgl_bayar' => 'datetime',
        'tgl_verifikasi' => 'datetime',
    ];

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function keluarga()
    {
        return $this->belongsTo(Keluarga::class);
    }

    public function dicatatOleh()
    {
        return $this->belongsTo(User::class, 'dicatat_oleh');
    }

    public function diverifikasiOleh()
    {
        return $this->belongsTo(User::class, 'diverifikasi_oleh');
    }

    public function labelJenis(): string
    {
        return match ($this->jenis) {
            'IURAN_SAMPAH' => 'Iuran Sampah',
            'SUMBANGAN' => 'Sumbangan',
            'DENDA' => 'Denda',
            'KEGIATAN_RT' => 'Kegiatan RT',
            'KEBERSIHAN' => 'Kebersihan',
            default => 'Pembayaran',
        };
    }

    public function iconJenis(): string
    {
        return match ($this->jenis) {
            'IURAN_SAMPAH' => '♻️',
            'SUMBANGAN' => '🎁',
            'DENDA' => '⚠️',
            'KEGIATAN_RT' => '🎉',
            'KEBERSIHAN' => '🧹',
            default => '💰',
        };
    }

    public function namaLengkap(): string
    {
        $label = $this->labelJenis();
        return $this->judul ? "{$label} — {$this->judul}" : $label;
    }
}