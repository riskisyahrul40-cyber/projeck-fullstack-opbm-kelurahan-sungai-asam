<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Services\TagihanService;
use Illuminate\Http\Request;

class SetoranController extends Controller
{
    public function verifikasi(Request $request, string $id, TagihanService $tagihanService)
    {
        $data = $request->validate([
            'action' => 'required|in:APPROVE,TOLAK,CANCEL',
            'tgl_bayar' => 'nullable|date',
            'catatan' => 'required_if:action,TOLAK|nullable|string|max:2000',
        ]);
        abort_unless($request->user()->rt_id, 403);

        return back()->with('success', $tagihanService->verifikasiPembayaran($id, $request->user()->rt_id, $request->user()->id, $data));
    }
}
