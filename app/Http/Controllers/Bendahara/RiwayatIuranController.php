<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RiwayatIuranController extends Controller
{
    public function show(Request $request, string $id): Response
    {
        $iuran = $this->cariUntukRt($request, $id);

        return Inertia::render('Bendahara/Iuran/Riwayat', [
            'tagihan' => [
                'id' => $iuran->id,
                'jenis' => $iuran->jenis,
                'nama' => $iuran->namaLengkap(),
                'keluarga' => $iuran->keluarga->nama_kk,
                'bulan' => $iuran->bulan->format('Y-m'),
                'periode' => $iuran->bulan->locale('id')->translatedFormat('F Y'),
                'status' => $iuran->dibatalkan_pada ? 'DIBATALKAN' : $iuran->status,
                'alasan_pembatalan' => $iuran->alasan_pembatalan,
                'boleh_dibatalkan' => $iuran->bolehDibatalkan() && in_array($request->user()->role, ['admin', 'bendahara'], true),
            ],
            'aktivitas' => $iuran->aktivitas()
                ->latest()->orderByDesc('id')->paginate(15)
                ->through(fn ($aktivitas) => $aktivitas->only([
                    'id', 'nama_pengguna', 'aksi', 'sebelum', 'sesudah', 'alasan', 'created_at',
                ])),
        ]);
    }

    public function batal(Request $request, string $id): RedirectResponse
    {
        $data = $request->validate(['alasan' => 'required|string|max:1000']);

        DB::transaction(function () use ($request, $id, $data) {
            $iuran = $this->cariUntukRt($request, $id, kunci: true);
            if ($iuran->dibatalkan_pada) {
                return;
            }

            if (! $iuran->bolehDibatalkan()) {
                throw ValidationException::withMessages([
                    'alasan' => 'Tagihan hanya bisa dibatalkan jika belum lunas dan tidak sedang menunggu verifikasi atau pembayaran online.',
                ]);
            }

            $iuran->update([
                'dibatalkan_pada' => now(),
                'dibatalkan_oleh' => $request->user()->id,
                'alasan_pembatalan' => $data['alasan'],
            ]);
        });

        return redirect()->route('bendahara.iuran.riwayat', $id)->with('success', 'Tagihan dibatalkan dan riwayatnya tersimpan.');
    }

    private function cariUntukRt(Request $request, string $id, bool $kunci = false): Iuran
    {
        $rtId = $request->user()->rt_id;
        abort_unless($rtId, 403);

        return Iuran::termasukDibatalkan()
            ->with('keluarga:id,nama_kk')
            ->whereHas('keluarga', fn ($query) => $query->where('rt_id', $rtId))
            ->when($kunci, fn ($query) => $query->lockForUpdate())
            ->findOrFail($id);
    }
}
