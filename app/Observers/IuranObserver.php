<?php

namespace App\Observers;

use App\Models\Iuran;
use App\Notifications\IuranDiperbarui;
use App\Services\NotifikasiTagihan;
use Illuminate\Support\Facades\Auth;

class IuranObserver
{
    private const KOLOM = [
        'jenis', 'judul', 'keterangan', 'bulan', 'jumlah', 'status', 'metode', 'tgl_bayar',
        'jatuh_tempo', 'catatan_verifikasi', 'tgl_upload_bukti', 'dibatalkan_pada', 'alasan_pembatalan',
    ];

    public function __construct(private NotifikasiTagihan $notifikasi) {}

    public function created(Iuran $iuran): void
    {
        $this->catat($iuran, 'DITERBITKAN', []);

        $jenis = match (true) {
            $iuran->status === 'LUNAS' => 'PEMBAYARAN_DIVERIFIKASI',
            $iuran->jenis === 'DENDA' => 'DENDA_BARU',
            default => 'TAGIHAN_BARU',
        };

        $this->kirim($iuran, $jenis);
    }

    public function updated(Iuran $iuran): void
    {
        $kolomBerubah = array_intersect(self::KOLOM, array_keys($iuran->getChanges()));
        if ($kolomBerubah) {
            $aksi = match (true) {
                $iuran->wasChanged('dibatalkan_pada') => 'DIBATALKAN',
                $iuran->wasChanged('status') && $iuran->status === 'LUNAS' => 'DIVERIFIKASI',
                $iuran->wasChanged('status') && $iuran->status === 'DITOLAK' => 'DITOLAK',
                default => 'DIUBAH',
            };
            $this->catat($iuran, $aksi, $kolomBerubah);
        }

        if ($iuran->wasChanged('dibatalkan_pada') && $iuran->dibatalkan_pada) {
            $this->kirim($iuran, 'TAGIHAN_DIBATALKAN');

            return;
        }

        if ($iuran->jenis === 'DENDA' && $iuran->wasChanged(['jumlah', 'judul', 'keterangan', 'jatuh_tempo'])) {
            $this->kirim($iuran, 'DENDA_DIUBAH');
        }

        if ($iuran->wasChanged('status') && in_array($iuran->status, ['LUNAS', 'DITOLAK'], true)) {
            $this->kirim($iuran, $iuran->status === 'LUNAS' ? 'PEMBAYARAN_DIVERIFIKASI' : 'PEMBAYARAN_DITOLAK');
        }
    }

    private function kirim(Iuran $iuran, string $jenis): void
    {
        $this->notifikasi->penerima($iuran->keluarga_id)?->notify(new IuranDiperbarui($iuran, $jenis));
    }

    private function catat(Iuran $iuran, string $aksi, array $perubahan): void
    {
        $pengguna = Auth::user();
        $kolom = array_flip($perubahan ?: self::KOLOM);
        $iuran->aktivitas()->create([
            'pengguna_id' => $pengguna?->id,
            'nama_pengguna' => $pengguna?->nama,
            'aksi' => $aksi,
            'sebelum' => $perubahan ? array_intersect_key($iuran->getRawOriginal(), $kolom) : null,
            'sesudah' => array_intersect_key($iuran->getAttributes(), $kolom),
            'alasan' => match ($aksi) {
                'DIBATALKAN' => $iuran->alasan_pembatalan,
                'DITOLAK', 'DIVERIFIKASI' => $iuran->catatan_verifikasi ?? $iuran->alasanAktivitas,
                'DITERBITKAN' => $iuran->keterangan,
                default => $iuran->alasanAktivitas,
            },
        ]);
    }
}
