<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids; // Tambahkan ini jika ID model menggunakan UUID

class Kas extends Model
{
    // use HasUuids; // Buka komentar ini jika ID tabel kas Anda ingin menggunakan UUID. Jika pakai auto-increment (angka), biarkan terbuka.

    protected $table = 'kas';

    protected $fillable = [
        'rt_id', 'tanggal', 'tipe', 'jumlah', 'keterangan'
    ];

    protected $casts = [
        'tanggal' => 'date',
        'jumlah' => 'float',
    ];

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }
}