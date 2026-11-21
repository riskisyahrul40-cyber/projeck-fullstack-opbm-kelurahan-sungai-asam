<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Models\SetoranRt;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SetoranController extends Controller
{
    public function index(Request $request)
    {
        $bulan = $request->input('bulan', now()->format('Y-m'));
        $rtId = $request->input('rt_id');

        $query = SetoranRt::with(['rt', 'dikonfirmasiOleh'])
            ->whereYear('bulan', substr($bulan, 0, 4))
            ->whereMonth('bulan', substr($bulan, 5, 2));

        if ($rtId) {
            $query->where('rt_id', $rtId);
        }

        $setorans = $query->orderBy('rt_id')->get()->map(function ($s) {
            return [
                'id' => $s->id,
                'rt' => $s->rt->nama_rt,
                'bulan' => $s->bulanLabel(),
                'total_cash' => (float) $s->total_cash,
                'total_transfer' => (float) $s->total_transfer,
                'total_qris' => (float) $s->total_qris,
                'total_disetor' => (float) $s->total_disetor,
                'nominal_aktual' => (float) $s->nominal_aktual,
                'selisih' => (float) $s->selisih,
                'status' => $s->status,
                'tgl_setor' => $s->tgl_setor?->format('d/m/Y H:i'),
                'catatan_rt' => $s->catatan_rt,
                'catatan_paguyuban' => $s->catatan_paguyuban,
            ];
        });

        return Inertia::render('Admin/Setoran/Index', [
            'setorans' => $setorans,
            'rts' => Rt::select('id', 'nama_rt')->get(),
            'filters' => [
                'bulan' => $bulan,
                'rt_id' => $rtId,
            ],
        ]);
    }

    public function terima(Request $request, $id)
    {
        $setoran = SetoranRt::findOrFail($id);

        $setoran->update([
            'status' => 'DITERIMA',
            'nominal_aktual' => $setoran->total_disetor,
            'selisih' => 0,
            'tgl_konfirmasi' => now(),
            'dikonfirmasi_oleh' => Auth::id(),
            'catatan_paguyuban' => $request->catatan_paguyuban,
        ]);

        return back()->with('success', 'Setoran RT ' . $setoran->rt->nama_rt . ' berhasil DITERIMA.');
    }

    public function tolak(Request $request, $id)
    {
        $request->validate([
            'catatan_paguyuban' => 'required|string|max:255'
        ]);

        $setoran = SetoranRt::findOrFail($id);

        $setoran->update([
            'status' => 'DITOLAK',
            'tgl_konfirmasi' => now(),
            'dikonfirmasi_oleh' => Auth::id(),
            'catatan_paguyuban' => $request->catatan_paguyuban,
        ]);

        return back()->with('success', 'Setoran RT ' . $setoran->rt->nama_rt . ' DITOLAK.');
    }

    public function batal($id)
    {
        $setoran = SetoranRt::findOrFail($id);

        $setoran->update([
            'status' => 'MENUNGGU',
            'nominal_aktual' => null,
            'selisih' => null,
            'tgl_konfirmasi' => null,
            'dikonfirmasi_oleh' => null,
            'catatan_paguyuban' => null,
        ]);

        return back()->with('success', 'Status setoran RT ' . $setoran->rt->nama_rt . ' berhasil dibatalkan dan dikembalikan ke Menunggu.');
    }
}