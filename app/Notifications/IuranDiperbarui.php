<?php

namespace App\Notifications;

use App\Models\Iuran;
use Illuminate\Notifications\Notification;

class IuranDiperbarui extends Notification
{
    public function __construct(public Iuran $iuran, public string $jenis) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $judul = match ($this->jenis) {
            'DENDA_BARU' => 'Denda baru',
            'DENDA_DIUBAH' => 'Denda diperbarui',
            'TAGIHAN_BARU' => 'Tagihan baru',
            'PEMBAYARAN_DIVERIFIKASI' => 'Pembayaran diverifikasi',
            'PEMBAYARAN_DITOLAK' => 'Pembayaran ditolak',
            'TAGIHAN_DIBATALKAN' => $this->iuran->jenis === 'DENDA' ? 'Denda dibatalkan' : 'Tagihan dibatalkan',
            'JATUH_TEMPO_DEKAT' => 'Pengingat jatuh tempo',
            'JATUH_TEMPO_LEWAT' => 'Tagihan melewati jatuh tempo',
        };

        return [
            'jenis' => $this->jenis,
            'judul' => $judul,
            'tagihan' => $this->iuran->namaLengkap(),
            'iuran_id' => $this->iuran->id,
            'periode' => $this->iuran->bulan->locale('id')->translatedFormat('F Y'),
            'jumlah' => (float) $this->iuran->jumlah,
            'jatuh_tempo' => $this->iuran->jatuh_tempo?->locale('id')->translatedFormat('j F Y'),
            'catatan' => match ($this->jenis) {
                'DENDA_BARU', 'DENDA_DIUBAH' => $this->iuran->keterangan,
                'PEMBAYARAN_DITOLAK' => $this->iuran->catatan_verifikasi,
                'TAGIHAN_DIBATALKAN' => $this->iuran->alasan_pembatalan,
                default => null,
            },
        ];
    }
}
