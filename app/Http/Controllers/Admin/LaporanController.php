<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Services\LaporanSpreadsheet;
use App\Services\RingkasanPaguyuban;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class LaporanController extends Controller
{
    public function index(Request $request, RingkasanPaguyuban $laporan): Response
    {
        $filter = $this->filter($request);

        return Inertia::render('Admin/Laporan/Index', [
            'summary' => $this->ringkasan($laporan, $filter),
            'rts' => Rt::orderBy('kode_rt')->get(['id', 'nama_rt']),
            'filters' => $filter,
            'status_labels' => RingkasanPaguyuban::STATUS,
        ]);
    }

    public function exportPdf(Request $request, RingkasanPaguyuban $laporan): \Illuminate\Http\Response
    {
        $filter = $this->filter($request);
        $summary = $this->ringkasan($laporan, $filter);

        return Pdf::loadView('pdf.laporan_global_paguyuban', [
            'summary' => $summary,
            'statusLabels' => RingkasanPaguyuban::STATUS,
            'tandaTangan' => $this->tandaTangan($request),
        ])->setPaper('a4', 'portrait')->download('Laporan_Global_Paguyuban_'.$filter['bulan'].'.pdf')
            ->header('Cache-Control', 'private, no-store');
    }

    public function exportExcel(Request $request, RingkasanPaguyuban $laporan): BinaryFileResponse
    {
        $filter = $this->filter($request);
        $summary = $this->ringkasan($laporan, $filter);

        return LaporanSpreadsheet::unduh(
            'Laporan_Global_Paguyuban_'.$filter['bulan'].'.xlsx',
            'Laporan Global Paguyuban',
            'Paguyuban OPBM Kota Jambi',
            ['Periode' => $summary['bulan_label'], 'Cakupan' => $summary['rt_label'].' · '.$summary['status_label']],
            [9, 27, 29, 21, 21, 21, 24, 24],
            function (LaporanSpreadsheet $sheet) use ($summary): void {
                $sheet->baris(['Total RT', 'KK / Unit', 'Warga', 'Setoran diterima'], 'kepala');
                $sheet->baris([$summary['total_rt'], $summary['total_kk'], $summary['total_warga'], $summary['total_setoran']], 'jumlah', [3]);
                $sheet->baris([], 'jeda');
                $sheet->baris(['No.', 'RT', 'Ketua RT', 'Pengajuan', 'Diterima', 'Selisih', 'Status', 'Waktu setor (WIB)'], 'kepala');
                foreach ($summary['rts'] as $index => $rt) {
                    $sheet->baris([
                        $index + 1, $rt['nama_rt'], $rt['ketua'], $rt['total_disetor'], $rt['nominal_diterima'],
                        $rt['selisih'], RingkasanPaguyuban::STATUS[$rt['status']], $rt['tgl_setor'],
                    ], kolomRupiah: [3, 4, 5]);
                }
                if ($summary['rts']->isEmpty()) {
                    $sheet->baris(['', 'Tidak ada RT yang sesuai dengan filter laporan.']);
                }
            },
            $this->tandaTangan($request),
            logo: true,
        );
    }

    /** @return array{mengetahui: string, nama_mengetahui: ?string, penyusun: string, nama_penyusun: ?string} */
    private function tandaTangan(Request $request): array
    {
        return [
            'mengetahui' => 'Ketua Paguyuban',
            'nama_mengetahui' => null,
            'penyusun' => 'Administrator Paguyuban',
            'nama_penyusun' => $request->user()->nama,
        ];
    }

    /** @return array{bulan: string, rt_id: ?string, status: string} */
    private function filter(Request $request): array
    {
        $data = $request->validate([
            'bulan' => 'nullable|date_format:Y-m',
            'rt_id' => 'nullable|uuid|exists:rt,id',
            'status' => ['nullable', Rule::in(array_keys(RingkasanPaguyuban::STATUS))],
        ]);

        return ['bulan' => $data['bulan'] ?? now()->format('Y-m'), 'rt_id' => $data['rt_id'] ?? null, 'status' => $data['status'] ?? 'ALL'];
    }

    /** @param array{bulan: string, rt_id: ?string, status: string} $filter */
    private function ringkasan(RingkasanPaguyuban $laporan, array $filter): array
    {
        return $laporan->buat(Carbon::parse($filter['bulan'].'-01'), $filter['rt_id'], $filter['status']);
    }
}
