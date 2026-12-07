<?php

namespace App\Models;

use App\Observers\IuranObserver;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[ObservedBy(IuranObserver::class)]
class Iuran extends Model
{
    use HasUuids;

    protected $table = 'iuran';

    public ?string $alasanAktivitas = null;

    protected $fillable = [
        'rt_id', 'keluarga_id', 'jenis', 'judul', 'keterangan',
        'bulan', 'jumlah', 'status', 'metode',
        'bukti_bayar_url', 'tgl_upload_bukti', 'tgl_bayar',
        'diverifikasi_oleh', 'tgl_verifikasi', 'catatan_verifikasi',
        'payment_ref', 'dicatat_oleh', 'referensi_penerbitan',
        'jatuh_tempo', 'dibatalkan_pada', 'dibatalkan_oleh', 'alasan_pembatalan',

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
        'jatuh_tempo' => 'date',
        'dibatalkan_pada' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope('belum_dibatalkan', fn (Builder $query) => $query->whereNull('iuran.dibatalkan_pada'));
    }

    protected function jatuhTempo(): Attribute
    {
        return Attribute::set(fn ($value) => $value ? $this->asDate($value)->toDateString() : null);
    }

    public function scopeTermasukDibatalkan(Builder $query): Builder
    {
        return $query->withoutGlobalScope('belum_dibatalkan');
    }

    public function aktivitas(): HasMany
    {
        return $this->hasMany(AktivitasIuran::class, 'iuran_id');
    }

    public function bolehDibatalkan(): bool
    {
        return ! $this->dibatalkan_pada
            && ! $this->snap_token
            && in_array($this->status, ['BELUM', 'DITOLAK'], true);
    }

    public function waktuPembayaran(): ?CarbonInterface
    {
        return ($this->tgl_bayar ?? $this->tgl_verifikasi)?->copy()->setTimezone('Asia/Jakarta');
    }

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
