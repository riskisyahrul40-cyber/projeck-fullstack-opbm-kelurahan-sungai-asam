<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Models\Keluarga;
use App\Models\AnggotaKeluarga;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LaporanController extends Controller
{
    public function index(Request $request)
    {
        $bulan = $request->input('bulan', now()->format('Y-m'));
        $rtId = $request->input('rt_id');
        $status = $request->input('status', 'ALL');

        $summary = $this->getSummary($bulan, $rtId, $status);

        return Inertia::render('Admin/Laporan/Index', [
            'summary' => $summary,
            'rts' => Rt::where('status', 'AKTIF')->select('id', 'nama_rt')->get(),
            'filters' => [
                'bulan' => $bulan,
                'rt_id' => $rtId,
                'status' => $status,
            ],
        ]);
    }

    public function exportPdf(Request $request)
    {
        $bulan = $request->input('bulan', now()->format('Y-m'));
        $rtId = $request->input('rt_id');
        $status = $request->input('status', 'ALL');

        $summary = $this->getSummary($bulan, $rtId, $status);

        $pdf = Pdf::loadView('pdf.laporan_global_paguyuban', compact('summary', 'bulan'))
            ->setPaper('a4', 'portrait');

        return $pdf->download('Laporan_Global_Paguyuban_' . $bulan . '.pdf');
    }

    public function exportExcel(Request $request)
    {
        $bulan = $request->input('bulan', now()->format('Y-m'));
        $rtId = $request->input('rt_id');
        $status = $request->input('status', 'ALL');

        $summary = $this->getSummary($bulan, $rtId, $status);

        $filename = 'Laporan_Global_Paguyuban_' . $bulan . '.xls';

        header("Content-Type: application/vnd.ms-excel");
        header("Content-Disposition: attachment; filename=\"$filename\"");
        header("Pragma: no-cache");
        header("Expires: 0");

        return view('pdf.laporan_global_excel', compact('summary', 'bulan'));
    }

    private function getSummary($bulan, $rtId = null, $statusFilter = 'ALL')
    {
        $tgl = Carbon::parse($bulan . '-01');

        // 1. Filter RT terlebih dahulu
        $queryRt = Rt::with('ketua')->where('status', 'AKTIF');
        if ($rtId) {
            $queryRt->where('id', $rtId);
        }
        $rtsData = $queryRt->orderBy('nama_rt')->get();

        // 2. Hitung statistik berdasarkan RT yang terpilih
        $totalRt = $rtsData->count();
        
        $totalKk = Keluarga::whereIn('rt_id', $rtsData->pluck('id'))
            ->where('status', 'AKTIF')
            ->count();
            
        $totalWarga = AnggotaKeluarga::whereHas('keluarga', function($q) use ($rtsData) {
            $q->whereIn('rt_id', $rtsData->pluck('id'));
        })->where('status', 'AKTIF')->count();

        $totalSetoran = SetoranRt::whereIn('rt_id', $rtsData->pluck('id'))
            ->whereYear('bulan', $tgl->year)
            ->whereMonth('bulan', $tgl->month)
            ->where('status', 'DITERIMA')
            ->sum('total_disetor');

        // 3. Rincian per RT
        $rts = $rtsData->map(function ($rt) use ($tgl) {
            $setoran = SetoranRt::where('rt_id', $rt->id)
                ->whereYear('bulan', $tgl->year)
                ->whereMonth('bulan', $tgl->month)
                ->first();

            return [
                'id' => $rt->id,
                'nama_rt' => $rt->nama_rt,
                'ketua' => $rt->ketua?->nama ?? '-',
                'total_disetor' => $setoran ? (float) $setoran->total_disetor : 0,
                'status' => $setoran ? $setoran->status : 'BELUM_SETOR',
                'tgl_setor' => $setoran && $setoran->tgl_setor ? $setoran->tgl_setor->format('d/m/Y H:i') : '-',
            ];
        });

        // 4. Filter Status jika dipilih
        if ($statusFilter && $statusFilter !== 'ALL') {
            $rts = $rts->where('status', $statusFilter)->values();
        }

        return [
            'total_rt' => $rts->count(), // Total RT menyesuaikan filter
            'total_kk' => $totalKk,
            'total_warga' => $totalWarga,
            'total_setoran' => (float) $totalSetoran,
            'rts' => $rts,
            'bulan_label' => $tgl->translatedFormat('F Y'),
        ];
    }
}