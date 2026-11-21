<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Iuran;
use App\Models\SetoranRt;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class SetorPaguyubanController extends Controller
{
    public function index()
    {
        $rtId = Auth::user()->rt_id;

        // Hitung Total Pemasukan dari Iuran (Status LUNAS)
        $totalPemasukan = Iuran::whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->where('status', 'LUNAS')
            ->sum('jumlah');

        // Hitung Total yang sudah disetor ke Paguyuban (Status DITERIMA)
        $totalDisetor = SetoranRt::where('rt_id', $rtId)
            ->where('status', 'DITERIMA')
            ->sum('total_disetor');

        // Sisa Kas = Pemasukan - Pengeluaran
        $sisaKas = $totalPemasukan - $totalDisetor;

        // Ambil Riwayat Setoran
        $riwayat = SetoranRt::where('rt_id', $rtId)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'total_setor' => (float) $s->total_disetor,
                'tanggal' => $s->created_at->format('d/m/Y H:i'),
                'status' => $s->status,
                'catatan' => $s->catatan_rt,
            ]);

        return Inertia::render('Bendahara/SetorPaguyuban/Index', [
            'saldo_kas' => (float) $sisaKas,
            'riwayat_setoran' => $riwayat,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'total_setor' => 'required|numeric|min:1000',
            'catatan' => 'nullable|string|max:255',
        ]);

        $rtId = Auth::user()->rt_id;
        $bulan = Carbon::now()->startOfMonth(); // Kunci ke awal bulan ini

        // Cek sisa kas saat ini
        $totalPemasukan = Iuran::whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->where('status', 'LUNAS')
            ->sum('jumlah');
            
        $totalDisetor = SetoranRt::where('rt_id', $rtId)->where('status', 'DITERIMA')->sum('total_disetor');
        $sisaKas = $totalPemasukan - $totalDisetor;

        if ($validated['total_setor'] > $sisaKas) {
            return back()->withErrors(['total_setor' => 'Jumlah setor melebihi sisa kas RT Anda (Maksimal Rp ' . number_format($sisaKas, 0, ',', '.') . ')']);
        }

        // ⭐ PERBAIKAN: Menggunakan updateOrCreate untuk mencegah Duplicate Entry
        SetoranRt::updateOrCreate(
            [
                // Cari berdasarkan RT dan Bulan
                'rt_id' => $rtId,
                'bulan' => $bulan,
            ],
            [
                // Jika belum ada, ini akan dibuat. Jika sudah ada, ini akan diperbarui.
                'total_disetor' => $validated['total_setor'],
                'catatan_rt' => $validated['catatan'],
                'status' => 'MENUNGGU', 
                'tgl_setor' => now(),
            ]
        );

        return back()->with('success', 'Setoran berhasil disimpan dan menunggu konfirmasi Paguyuban.');
    }
}