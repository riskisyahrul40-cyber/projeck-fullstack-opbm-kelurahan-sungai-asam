<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use App\Notifications\IuranDiperbarui;
use App\Notifications\PemberitahuanLayanan;
use App\Services\NotifikasiTagihan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class NotifikasiController extends Controller
{
    public function index(Request $request, NotifikasiTagihan $notifikasi): JsonResponse
    {
        $keluargaId = $request->user()->anggota?->keluarga_id;
        if ($keluargaId && Cache::add('pengingat-iuran:'.$keluargaId, true, 60)) {
            $notifikasi->kirimPengingat($keluargaId);
        }

        $notifications = $request->user()->notifications()->whereIn('type', [IuranDiperbarui::class, PemberitahuanLayanan::class]);
        $page = (clone $notifications)->orderByDesc('id')->simplePaginate(8);

        return response()->json([
            'belum_dibaca' => (clone $notifications)->whereNull('read_at')->count(),
            'ada_lagi' => $page->hasMorePages(),
            'notifikasi' => $page->getCollection()->map(fn ($notification) => [
                ...$notification->data,
                'id' => $notification->id,
                'dibaca' => $notification->read_at !== null,
                'waktu' => $notification->created_at->toIso8601String(),
            ]),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function buka(Request $request, string $id): RedirectResponse
    {
        $notification = $request->user()->notifications()
            ->whereIn('type', [IuranDiperbarui::class, PemberitahuanLayanan::class])->findOrFail($id);
        $request->user()->unreadNotifications()->whereKey($notification->id)->update(['read_at' => now()]);

        if ($notification->type === PemberitahuanLayanan::class) {
            return redirect()->route(match ($notification->data['tujuan'] ?? null) {
                'jadwal' => 'warga.layanan.jadwal',
                'pengumuman' => 'warga.layanan.pengumuman',
                'pengaduan' => 'warga.pengaduan.index',
                default => 'warga.dashboard',
            });
        }

        $keluargaId = $request->user()->anggota?->keluarga_id;
        $iuran = $keluargaId
            ? Iuran::termasukDibatalkan()->where('keluarga_id', $keluargaId)->find($notification->data['iuran_id'])
            : null;

        return redirect()->route('warga.iuran.index', $iuran ? [
            'bulan' => $iuran->bulan->format('Y-m'),
            'tagihan' => $iuran->id,
        ] : []);
    }
}
