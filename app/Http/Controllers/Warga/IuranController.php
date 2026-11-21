<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class IuranController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $keluarga = $user->anggota?->keluarga; 

        if (!$keluarga) {
            return redirect('/warga/dashboard')->withErrors(['error' => 'Data keluarga tidak ditemukan.']);
        }

        $bulanDipilih = $request->input('bulan') 
            ? Carbon::parse($request->input('bulan'))->startOfMonth() 
            : Carbon::now()->startOfMonth();

        $tagihanAktif = Iuran::where('keluarga_id', $keluarga->id)
            ->whereMonth('bulan', $bulanDipilih->month)
            ->whereYear('bulan', $bulanDipilih->year)
            ->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'DITOLAK'])
            ->get()
            ->map(fn($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'icon_jenis' => $i->iconJenis(),
                'nama_lengkap' => $i->namaLengkap(),
                'bulan_label' => $i->bulan->translatedFormat('F Y'),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'keterangan' => $i->keterangan,
                'catatan_verifikasi' => $i->catatan_verifikasi,
            ]);

        $riwayat = Iuran::where('keluarga_id', $keluarga->id)
            ->whereMonth('bulan', $bulanDipilih->month)
            ->whereYear('bulan', $bulanDipilih->year)
            ->where('status', 'LUNAS')
            ->get()
            ->map(fn($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'icon_jenis' => $i->iconJenis(),
                'nama_lengkap' => $i->namaLengkap(),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'metode' => $i->metode,
                'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y H:i'),
            ]);

        $daftarBulan = collect(range(5, 0))->map(fn($i) => now()->subMonths($i)->format('Y-m'));

        return Inertia::render('Warga/Iuran/Index', [
            'keluarga' => $keluarga,
            'tagihan_aktif' => $tagihanAktif,
            'iuran' => $riwayat,
            'bulan' => $bulanDipilih->format('Y-m'),
            'bulan_label' => $bulanDipilih->translatedFormat('F Y'),
            'daftar_bulan' => $daftarBulan,
            'info_pembayaran' => [
                'metode_cash_aktif' => $keluarga->rt->metode_cash_aktif ?? true,
                'metode_transfer_aktif' => $keluarga->rt->metode_transfer_aktif ?? true,
                'metode_qris_aktif' => $keluarga->rt->metode_qris_aktif ?? false,
                'bank_nama' => $keluarga->rt->bank_nama ?? null,
                'bank_no_rekening' => $keluarga->rt->bank_no_rekening ?? null,
                'bank_atas_nama' => $keluarga->rt->bank_atas_nama ?? null,
                'qris_image_url' => $keluarga->rt->qris_image_url ?? null,
            ],
        ]);
    }

    public function bayar(Request $request, $id)
    {
        $iuran = Iuran::findOrFail($id);
        
        if ($iuran->keluarga_id !== Auth::user()->anggota?->keluarga_id) {
            abort(403);
        }

        $request->validate([
            'metode' => 'required|in:CASH,TRANSFER,QRIS',
            'bukti' => 'required_if:metode,TRANSFER,QRIS|nullable|image|max:5120',
        ]);

        $dataToUpdate = [
            'metode' => $request->metode,
        ];

        if ($request->metode === 'CASH') {
            $dataToUpdate['status'] = 'BELUM'; 
        } else {
            if ($request->hasFile('bukti')) {
                $path = $request->file('bukti')->store('bukti_bayar', 'public');
                $dataToUpdate['bukti_bayar_url'] = $path;
                $dataToUpdate['tgl_upload_bukti'] = now();
            }
            $dataToUpdate['status'] = 'MENUNGGU_VERIFIKASI';
        }

        $iuran->update($dataToUpdate);

        return back()->with('success', 'Pembayaran berhasil diproses.');
    }
}