<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Services\SetoranPaguyubanService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SetoranController extends Controller
{
    public function index(Request $request): Response
    {
        $filter = $request->validate([
            'bulan' => 'nullable|date_format:Y-m',
            'rt_id' => 'nullable|uuid|exists:rt,id',
            'status' => 'nullable|in:ALL,MENUNGGU,DITERIMA,DITOLAK',
        ]);
        $bulan = $filter['bulan'] ?? now()->format('Y-m');
        $rtId = $filter['rt_id'] ?? null;
        $status = $filter['status'] ?? 'ALL';

        $setoran = SetoranRt::with('rt:id,nama_rt')->periode(Carbon::parse($bulan.'-01'))
            ->when($rtId, fn ($query) => $query->where('rt_id', $rtId))
            ->when($status !== 'ALL', fn ($query) => $query->where('status', $status))
            ->orderByRaw("CASE WHEN status = 'MENUNGGU' THEN 0 ELSE 1 END")
            ->orderByDesc('tgl_setor')->paginate(20)->withQueryString()
            ->through(fn (SetoranRt $item) => $this->ringkas($item));

        return Inertia::render('Admin/Setoran/Index', [
            'setorans' => $setoran,
            'rts' => Rt::orderBy('nama_rt')->get(['id', 'nama_rt']),
            'filters' => ['bulan' => $bulan, 'rt_id' => $rtId, 'status' => $status],
        ]);
    }

    public function show(string $id): Response
    {
        $setoran = SetoranRt::with('rt', 'dikonfirmasiOleh')->findOrFail($id);

        return Inertia::render('Admin/Setoran/Show', [
            'setoran' => [
                ...$this->ringkas($setoran),
                'rt_id' => $setoran->rt_id,
                'periode' => $setoran->bulan->format('Y-m'),
                'versi' => $setoran->versi(),
                'catatan_rt' => $setoran->catatan_rt,
                'catatan_paguyuban' => $setoran->catatan_paguyuban,
                'pemeriksa' => $setoran->dikonfirmasiOleh?->nama,
                'tgl_konfirmasi' => $setoran->tgl_konfirmasi?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                'bukti_url' => $setoran->bukti_setoran ? route('admin.setoran.bukti', $id, absolute: false) : null,
                'total_cash' => (float) $setoran->total_cash,
                'total_transfer' => (float) $setoran->total_transfer,
                'total_qris' => (float) $setoran->total_qris,
            ],
            'aktivitas' => DB::table('aktivitas_setoran_rt')->where('setoran_rt_id', $id)->orderByDesc('id')->simplePaginate(15)
                ->through(fn ($item) => [
                    'id' => $item->id,
                    'aksi' => $item->aksi,
                    'alasan' => $item->alasan,
                    'nama_pengguna' => $item->nama_pengguna,
                    'waktu' => Carbon::parse($item->created_at)->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                    'sebelum' => Arr::except(json_decode($item->sebelum ?? '{}', true, 512, JSON_THROW_ON_ERROR), ['bukti_setoran']),
                    'sesudah' => Arr::except(json_decode($item->sesudah, true, 512, JSON_THROW_ON_ERROR), ['bukti_setoran']),
                ]),
        ]);
    }

    public function terima(Request $request, string $id, SetoranPaguyubanService $service): RedirectResponse
    {
        return $this->tinjau($request, $id, $service, 'DITERIMA');
    }

    public function tolak(Request $request, string $id, SetoranPaguyubanService $service): RedirectResponse
    {
        return $this->tinjau($request, $id, $service, 'DITOLAK');
    }

    public function koreksi(Request $request, string $id, SetoranPaguyubanService $service): RedirectResponse
    {
        return $this->tinjau($request, $id, $service, 'KOREKSI');
    }

    public function batal(Request $request, string $id, SetoranPaguyubanService $service): RedirectResponse
    {
        return $this->tinjau($request, $id, $service, 'DIBUKA_ULANG');
    }

    public function bukti(string $id, SetoranPaguyubanService $service): StreamedResponse
    {
        return $service->bukti(SetoranRt::findOrFail($id));
    }

    private function tinjau(Request $request, string $id, SetoranPaguyubanService $service, string $aksi): RedirectResponse
    {
        $nominal = in_array($aksi, ['DITERIMA', 'KOREKSI'], true);
        $data = $request->validate([
            'versi' => 'required|string|size:64',
            'nominal_aktual' => $nominal ? 'required|numeric|decimal:0,2|min:0.01|max:9999999999999.99' : 'prohibited',
            'alasan' => ($aksi === 'DITERIMA' ? 'nullable' : 'required').'|string|max:1000',
        ]);

        $service->tinjau(
            SetoranRt::findOrFail($id),
            $request->user(),
            $aksi,
            $nominal ? (float) $data['nominal_aktual'] : null,
            $data['alasan'] ?? null,
            $data['versi'],
        );

        return redirect()->route('admin.setoran.show', $id)->with('success', match ($aksi) {
            'DITERIMA' => 'Setoran diterima dan nominalnya tercatat.',
            'DITOLAK' => 'Setoran ditolak dengan alasan yang bisa dilihat RT.',
            'KOREKSI' => 'Nominal setoran dikoreksi dan riwayatnya tersimpan.',
            'DIBUKA_ULANG' => 'Setoran dikembalikan ke status Menunggu Verifikasi.',
        });
    }

    private function ringkas(SetoranRt $setoran): array
    {
        return [
            'id' => $setoran->id,
            'rt' => $setoran->rt->nama_rt,
            'bulan' => $setoran->bulanLabel(),
            'total_disetor' => (float) $setoran->total_disetor,
            'nominal_aktual' => $setoran->nominalDiterima(),
            'selisih' => $setoran->nominalDiterima() === null ? null : round($setoran->nominalDiterima() - (float) $setoran->total_disetor, 2),
            'status' => $setoran->status,
            'tgl_setor' => $setoran->tgl_setor?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            'ada_bukti' => filled($setoran->bukti_setoran),
        ];
    }
}
