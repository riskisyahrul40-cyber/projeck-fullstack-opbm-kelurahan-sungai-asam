<?php

namespace App\Services;

use App\Models\AnggotaKeluarga;
use App\Models\Iuran;
use App\Models\User;
use App\Notifications\IuranDiperbarui;
use Illuminate\Support\Facades\DB;

class NotifikasiTagihan
{
    public function penerima(string $keluargaId): ?User
    {
        $akunAktif = fn ($query) => $query->where('role', 'warga')->where('status', 'AKTIF');
        $anggota = AnggotaKeluarga::where('keluarga_id', $keluargaId)
            ->where('status', 'AKTIF')
            ->withWhereHas('user', $akunAktif)
            ->orderByRaw("CASE WHEN peran = 'KEPALA_KELUARGA' THEN 0 ELSE 1 END")
            ->orderBy('id')
            ->first();

        return $anggota?->user;
    }

    public function kirimPengingat(?string $keluargaId = null): int
    {
        $hariIni = now('Asia/Jakarta')->startOfDay();
        $tanggal = $hariIni->toDateString();
        $batas = $hariIni->copy()->addDays(3)->toDateString();
        $terkirim = 0;

        $tagihan = Iuran::whereIn('status', ['BELUM', 'DITOLAK'])
            ->where('jatuh_tempo', '<=', $batas)
            ->whereHas('keluarga', fn ($query) => $query->where('status', 'AKTIF'))
            ->when($keluargaId, fn ($query) => $query->where('keluarga_id', $keluargaId))
            ->whereNotExists(function ($query) use ($tanggal) {
                $query->selectRaw('1')->from('pengingat_iuran')
                    ->whereColumn('iuran_id', 'iuran.id')
                    ->whereColumn('pengingat_iuran.jatuh_tempo', 'iuran.jatuh_tempo')
                    ->whereRaw(
                        "pengingat_iuran.jenis = CASE WHEN iuran.jatuh_tempo < ? THEN 'JATUH_TEMPO_LEWAT' ELSE 'JATUH_TEMPO_DEKAT' END",
                        [$tanggal],
                    );
            });

        foreach ($tagihan->select('id')->lazyById(200) as $calon) {
            $terkirim += (int) DB::transaction(function () use ($calon, $tanggal, $batas) {
                $iuran = Iuran::whereIn('status', ['BELUM', 'DITOLAK'])
                    ->where('jatuh_tempo', '<=', $batas)
                    ->whereHas('keluarga', fn ($query) => $query->where('status', 'AKTIF'))
                    ->lockForUpdate()->find($calon->id);
                if (! $iuran) {
                    return false;
                }

                $jatuhTempo = $iuran->jatuh_tempo->toDateString();
                $jenis = $jatuhTempo < $tanggal ? 'JATUH_TEMPO_LEWAT' : 'JATUH_TEMPO_DEKAT';
                $penerima = $this->penerima($iuran->keluarga_id);
                if (! $penerima) {
                    return false;
                }

                $baru = DB::table('pengingat_iuran')->insertOrIgnore([
                    'iuran_id' => $iuran->id,
                    'jatuh_tempo' => $jatuhTempo,
                    'jenis' => $jenis,
                    'dikirim_pada' => now(),
                ]);

                if ($baru) {
                    $penerima->notify(new IuranDiperbarui($iuran, $jenis));
                }

                return (bool) $baru;
            });
        }

        return $terkirim;
    }
}
