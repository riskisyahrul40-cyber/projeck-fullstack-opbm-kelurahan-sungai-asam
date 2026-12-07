<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\SetoranRt;
use App\Services\SetoranPaguyubanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SetorPaguyubanController extends Controller
{
    public function index(Request $request, SetoranPaguyubanService $service): Response
    {
        $rtId = $request->user()->rt_id;
        abort_unless($rtId, 403);
        $bulan = now()->startOfMonth();
        $riwayat = SetoranRt::where('rt_id', $rtId)->orderByDesc('bulan')->get();
        $bulanIni = $riwayat->first(fn (SetoranRt $item) => $item->bulan->isSameMonth($bulan));

        return Inertia::render('Bendahara/SetorPaguyuban/Index', [
            'saldo_kas' => $service->saldoRt($rtId),
            'setoran_bulan_ini' => $bulanIni ? $this->ringkas($bulanIni) : null,
            'riwayat_setoran' => $riwayat->map(fn (SetoranRt $s) => $this->ringkas($s)),
        ]);
    }

    public function store(Request $request, SetoranPaguyubanService $service, ?string $id = null): RedirectResponse
    {
        $data = $request->validate([
            'total_setor' => 'required|numeric|decimal:0,2|min:1000|max:9999999999999.99',
            'catatan' => 'nullable|string|max:255',
            'bukti_setoran' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
            'versi' => $id ? 'required|string|size:64' : 'prohibited',
        ]);

        $service->ajukan($request->user(), (float) $data['total_setor'], $data['catatan'] ?? null, $request->file('bukti_setoran'), $id, $data['versi'] ?? null);

        return ($id ? redirect()->route('bendahara.setorPaguyuban.show', $id, 303) : back())
            ->with('success', 'Setoran berhasil disimpan dan menunggu verifikasi Paguyuban.');
    }

    public function show(Request $request, string $id): Response
    {
        $setoran = SetoranRt::with('rt')->where('rt_id', $request->user()->rt_id)->findOrFail($id);

        return Inertia::render('Bendahara/SetorPaguyuban/Show', [
            'setoran' => [
                ...$this->ringkas($setoran),
                'nama_rt' => $setoran->rt->nama_rt,
                'versi' => $setoran->versi(),
                'waktu_konfirmasi' => $setoran->tgl_konfirmasi?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                'url_ajukan_ulang' => $setoran->status === 'DITOLAK'
                    ? route('bendahara.setorPaguyuban.ajukanUlang', $setoran, absolute: false)
                    : null,
            ],
        ]);
    }

    public function bukti(Request $request, string $id, SetoranPaguyubanService $service): StreamedResponse
    {
        $setoran = SetoranRt::where('rt_id', $request->user()->rt_id)->findOrFail($id);

        return $service->bukti($setoran);
    }

    private function ringkas(SetoranRt $setoran): array
    {
        return [
            'id' => $setoran->id,
            'total_setor' => (float) $setoran->total_disetor,
            'nominal_aktual' => $setoran->nominalDiterima(),
            'selisih' => $setoran->nominalDiterima() === null ? null : round($setoran->nominalDiterima() - (float) $setoran->total_disetor, 2),
            'tanggal' => ($setoran->tgl_setor ?? $setoran->created_at)?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            'bulan' => $setoran->bulanLabel(),
            'status' => $setoran->status,
            'catatan' => $setoran->catatan_rt,
            'catatan_paguyuban' => $setoran->catatan_paguyuban,
            'bukti_url' => $setoran->bukti_setoran ? route('bendahara.setorPaguyuban.bukti', $setoran, absolute: false) : null,
        ];
    }
}
