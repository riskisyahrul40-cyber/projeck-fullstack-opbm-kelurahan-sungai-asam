<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use App\Models\Keluarga;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class SetoranController extends Controller
{
    public function index(Request $request)
    {
        $rtId = Auth::user()->rt_id;
        $bulanIni = Carbon::now()->startOfMonth();
        $search = $request->input('search');

        $query = Keluarga::with('anggota')->where('rt_id', $rtId)->where('status', 'AKTIF');
        
        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('nama_kk', 'like', "%{$search}%")
                  ->orWhere('nik_kk', 'like', "%{$search}%");
            });
        }

        $allKeluarga = $query->get()->map(function($kk) use ($bulanIni) {
            $iuran = Iuran::where('keluarga_id', $kk->id)
                ->whereMonth('bulan', $bulanIni->month)
                ->whereYear('bulan', $bulanIni->year)
                ->first();

            $status = $iuran ? $iuran->status : 'BELUM_BAYAR';

            return [
                'id' => $kk->id,
                'nama_kk' => $kk->nama_kk,
                'nik_kk' => $kk->nik_kk,
                'iuran_id' => $iuran ? $iuran->id : null,
                'status' => $status,
                'jumlah' => $iuran ? (float) $iuran->jumlah : 20000,
                'bukti_bayar_url' => $iuran ? $iuran->bukti_bayar_url : null,
                'tgl_upload_bukti' => $iuran && $iuran->tgl_upload_bukti ? $iuran->tgl_upload_bukti->format('d/m/Y H:i') : null,
                'anggota' => $kk->anggota->map(fn($a) => [
                    'id' => $a->id, 'nama' => $a->nama, 'peran' => $a->peran
                ])
            ];
        });

        $sorted = $allKeluarga->sortBy(function($kk) {
            return match($kk['status']) {
                'MENUNGGU_VERIFIKASI' => 1,
                'BELUM' => 2,
                'BELUM_BAYAR' => 2,
                'LUNAS' => 3,
                'DITOLAK' => 4,
                default => 5,
            };
        })->values();

        return Inertia::render('Bendahara/Setoran/Index', [
            'keluarga' => $sorted,
            'bulan_label' => $bulanIni->translatedFormat('F Y'),
            'count_menunggu' => $allKeluarga->where('status', 'MENUNGGU_VERIFIKASI')->count(),
            'filters' => ['search' => $search]
        ]);
    }

    public function verifikasi(Request $request, $id)
    {
        $iuran = Iuran::findOrFail($id);
        $action = $request->input('action');

        if ($action === 'APPROVE') {
            $iuran->status = 'LUNAS';
            $iuran->tgl_bayar = now();
            $iuran->save();
            return back()->with('success', 'Pembayaran berhasil di-ACC (LUNAS).');
        }

        if ($action === 'TOLAK') {
            $iuran->status = 'DITOLAK';
            $iuran->save();
            return back()->with('success', 'Bukti transfer telah ditolak.');
        }

        if ($action === 'CANCEL') {
            $iuran->status = 'BELUM';
            $iuran->tgl_bayar = null;
            $iuran->save();
            return back()->with('success', 'Status pembayaran berhasil dibatalkan.');
        }
    }
}