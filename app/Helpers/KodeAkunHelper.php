<?php

namespace App\Helpers;

use App\Models\User;

class KodeAkunHelper
{
    public static function forWarga(string $kodeRt, string $nik): string
    {
        $suffix = substr($nik, -4);
        return "A-{$kodeRt}-{$suffix}";
    }

    public static function forRt(string $kodeRt, string $role, string $rtId): string
    {
        $roleCode = match ($role) {
            'admin' => 'KET',
            'bendahara' => 'BEN',
            'sekretaris' => 'SEK',
            'petugas_cash' => 'CSH',
            default => 'UNK',
        };

        $urutan = User::where('rt_id', $rtId)->where('role', $role)->count() + 1;
        $urutanPad = str_pad($urutan, 3, '0', STR_PAD_LEFT);

        return "B-{$kodeRt}-{$roleCode}-{$urutanPad}";
    }

    public static function forPaguyuban(string $kodeKota): string
    {
        $urutan = User::where('role', 'paguyuban')->count() + 1;
        $urutanPad = str_pad($urutan, 3, '0', STR_PAD_LEFT);

        return "C-{$kodeKota}-{$urutanPad}";
    }
}