<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Notification;

class PemberitahuanRt extends Notification
{
    public const PERAN_PENGADUAN = ['admin', 'bendahara', 'sekretaris'];

    public const PERAN_SETORAN = ['admin', 'bendahara', 'sekretaris', 'petugas_cash'];

    public function __construct(
        public string $rtId,
        public string $judul,
        public string $catatan,
        public string $tujuan,
        public string $idTujuan,
    ) {}

    public function kirim(): void
    {
        $peran = $this->tujuan === 'pengaduan' ? self::PERAN_PENGADUAN : self::PERAN_SETORAN;

        foreach (User::where('rt_id', $this->rtId)->where('status', 'AKTIF')->whereIn('role', $peran)->lazyById() as $pengurus) {
            $pengurus->notify($this);
        }
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array{rt_id: string, judul: string, catatan: string, tujuan: string, id_tujuan: string, jenis: string} */
    public function toArray(object $notifiable): array
    {
        return [
            'rt_id' => $this->rtId,
            'judul' => $this->judul,
            'catatan' => $this->catatan,
            'tujuan' => $this->tujuan,
            'id_tujuan' => $this->idTujuan,
            'jenis' => 'LAYANAN',
        ];
    }
}
