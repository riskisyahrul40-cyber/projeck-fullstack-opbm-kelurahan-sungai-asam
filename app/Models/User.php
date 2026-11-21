<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasUuids;

    protected $fillable = [
        'kode_akun', 'anggota_id', 'rt_id', 'nama', 'foto_profil',
        'password', 'no_hp', 'email', 'role', 'jabatan',
        'status', 'failed_attempts', 'locked_until', 'dibuat_oleh',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'locked_until' => 'datetime',
        'failed_attempts' => 'integer',
    ];

    public function anggota()
    {
        return $this->belongsTo(AnggotaKeluarga::class, 'anggota_id');
    }

    public function rt()
    {
        return $this->belongsTo(Rt::class);
    }

    public function dibuatOleh()
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    public function getKeluargaAttribute()
    {
        return $this->anggota?->keluarga;
    }

    public function getNamaAttribute(): string
    {
        return $this->attributes['nama']
            ?? $this->anggota?->nama
            ?? 'Tanpa Nama';
    }

    public function getInisialAttribute(): string
    {
        $nama = $this->nama;
        if (!$nama) return '?';
        return strtoupper(substr(implode('', array_map(fn($w) => $w[0] ?? '', explode(' ', $nama))), 0, 2));
    }

    public function getFotoProfilUrlAttribute(): ?string
    {
        return $this->foto_profil ? asset('storage/' . $this->foto_profil) : null;
    }

    public function isPaguyuban(): bool { return $this->role === 'paguyuban'; }
    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isBendahara(): bool { return $this->role === 'bendahara'; }
    public function isSekretaris(): bool { return $this->role === 'sekretaris'; }
    public function isPetugasCash(): bool { return $this->role === 'petugas_cash'; }
    public function isWarga(): bool { return $this->role === 'warga'; }

    public function isKepalaKeluarga(): bool
    {
        return $this->role === 'warga'
            && $this->anggota?->peran === 'KEPALA_KELUARGA';
    }

    public function isPengurusRt(): bool
    {
        return in_array($this->role, ['admin', 'bendahara', 'sekretaris', 'petugas_cash']);
    }

    public function hasFotoProfil(): bool
    {
        return !empty($this->foto_profil);
    }

    public function labelRole(): string
    {
        return match ($this->role) {
            'paguyuban' => 'Paguyuban',
            'admin' => 'Ketua RT',
            'bendahara' => 'Bendahara RT',
            'sekretaris' => 'Sekretaris RT',
            'petugas_cash' => 'Petugas Cash',
            'warga' => 'Warga',
            default => ucfirst($this->role),
        };
    }
}