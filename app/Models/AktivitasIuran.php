<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AktivitasIuran extends Model
{
    use HasUuids;

    protected $table = 'aktivitas_iuran';

    protected $fillable = ['pengguna_id', 'nama_pengguna', 'aksi', 'sebelum', 'sesudah', 'alasan'];

    protected $casts = ['sebelum' => 'array', 'sesudah' => 'array'];
}
