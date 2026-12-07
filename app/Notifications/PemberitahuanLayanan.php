<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class PemberitahuanLayanan extends Notification
{
    public function __construct(public string $judul, public string $catatan, public string $tujuan) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return ['judul' => $this->judul, 'catatan' => $this->catatan, 'tujuan' => $this->tujuan, 'jenis' => 'LAYANAN'];
    }
}
