<?php

namespace App\Services;

use App\Models\AnggotaKeluarga;
use App\Models\Rt;
use Carbon\CarbonInterface;

class RingkasanPaguyuban
{
    public const STATUS = [
        'ALL' => 'Semua status',
        'BELUM_SETOR' => 'Belum setor',
        'MENUNGGU' => 'Menunggu verifikasi',
        'DITERIMA' => 'Diterima',
        'DITOLAK' => 'Ditolak',
    ];

    public function buat(CarbonInterface $bulan, ?string $rtId = null, string $status = 'ALL'): array
    {
        $periode = fn ($query) => $query->periode($bulan);
        $aktif = fn ($query) => $query->where('status', 'AKTIF');
        $rts = Rt::where(fn ($query) => $query->where('status', 'AKTIF')->orWhereHas('setoranRt', $periode))
            ->when($rtId, fn ($query) => $query->whereKey($rtId))
            ->with(['ketua', 'setoranRt' => fn ($query) => $periode($query)->orderByDesc('tgl_setor')])
            ->withCount([
                'keluarga as total_kk' => $aktif,
                'keluarga as total_kos' => fn ($query) => $aktif($query)->where('tipe_keluarga', 'RUMAH_KOS'),
                'keluarga as total_usaha' => fn ($query) => $aktif($query)->where('tipe_keluarga', 'PELAKU_USAHA'),
            ])
            ->orderBy('kode_rt')->get()
            ->map(function (Rt $rt) {
                $setoran = $rt->setoranRt->first();
                $diterima = $setoran?->nominalDiterima();

                return [
                    'id' => $rt->id,
                    'kode_rt' => $rt->kode_rt,
                    'nama_rt' => $rt->nama_rt,
                    'ketua' => $rt->ketua?->nama ?? '—',
                    'total_kk' => $rt->total_kk,
                    'total_usaha' => $rt->total_usaha,
                    'target' => (float) (($rt->total_kk - $rt->total_kos) * $rt->iuran_kk + $rt->total_kos * $rt->iuran_kos),
                    'setoran_id' => $setoran?->id,
                    'total_disetor' => $setoran ? (float) $setoran->total_disetor : null,
                    'nominal_diterima' => $diterima,
                    'selisih' => $diterima === null ? null : round($diterima - (float) $setoran->total_disetor, 2),
                    'status' => $setoran?->status ?? 'BELUM_SETOR',
                    'tgl_setor' => $setoran?->tgl_setor?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                ];
            });

        if ($status !== 'ALL') {
            $rts = $rts->where('status', $status)->values();
        }

        return [
            'total_rt' => $rts->count(),
            'total_kk' => $rts->sum('total_kk'),
            'total_warga' => AnggotaKeluarga::where('status', 'AKTIF')
                ->whereHas('keluarga', fn ($query) => $query->where('status', 'AKTIF')->whereIn('rt_id', $rts->pluck('id')))
                ->count(),
            'total_setoran' => $rts->sum('nominal_diterima'),
            'rts' => $rts,
            'bulan_label' => $bulan->locale('id')->translatedFormat('F Y'),
            'status_label' => self::STATUS[$status],
            'rt_label' => $rtId ? Rt::find($rtId)?->nama_rt : 'Semua RT',
        ];
    }
}
