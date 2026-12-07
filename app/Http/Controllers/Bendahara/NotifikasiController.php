<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\SetoranRt;
use App\Notifications\PemberitahuanRt;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotifikasiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notifications = $this->notifikasi($request);
        $page = (clone $notifications)->reorder()->latest()->orderByDesc('id')->simplePaginate(8);
        $user = $request->user();

        return response()->json([
            'belum_dibaca' => (clone $notifications)->whereNull('read_at')->count(),
            'ada_lagi' => $page->hasMorePages(),
            'tindak_lanjut' => [
                'pengaduan' => in_array($user->role, PemberitahuanRt::PERAN_PENGADUAN, true)
                    ? DB::table('pengaduan_warga')->where('rt_id', $user->rt_id)->where('status', 'DITERIMA')->count()
                    : 0,
                'setoran' => SetoranRt::where('rt_id', $user->rt_id)->where('status', 'DITOLAK')->count(),
            ],
            'notifikasi' => $page->getCollection()->map(fn ($notification) => [
                'judul' => $notification->data['judul'],
                'catatan' => $notification->data['catatan'],
                'jenis' => $notification->data['jenis'],
                'id' => $notification->id,
                'dibaca' => $notification->read_at !== null,
                'waktu' => $notification->created_at->toIso8601String(),
            ]),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function buka(Request $request, string $id): RedirectResponse
    {
        $notification = $this->notifikasi($request)->findOrFail($id);
        $notification->markAsRead();

        return redirect()->route(match ($notification->data['tujuan']) {
            'pengaduan' => 'bendahara.pengaduan.show',
            'setoran' => 'bendahara.setorPaguyuban.show',
        }, $notification->data['id_tujuan'], 303);
    }

    private function notifikasi(Request $request): MorphMany
    {
        $user = $request->user();
        abort_unless($user->rt_id && $user->status === 'AKTIF', 403);

        return $user->notifications()->where('type', PemberitahuanRt::class)
            ->where('data->rt_id', $user->rt_id)
            ->when(! in_array($user->role, PemberitahuanRt::PERAN_PENGADUAN, true), fn ($query) => $query->where('data->tujuan', '!=', 'pengaduan'));
    }
}
