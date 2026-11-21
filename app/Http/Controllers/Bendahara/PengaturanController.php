<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Keluarga;
use App\Models\Rt;

class PengaturanController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $rt = Rt::findOrFail($user->rt_id);

        $jumlahKkBiasa = Keluarga::where('rt_id', $rt->id)
            ->where('status', 'AKTIF')->where('tipe_keluarga', 'BIASA')->count();
        $jumlahRumahKos = Keluarga::where('rt_id', $rt->id)
            ->where('status', 'AKTIF')->where('tipe_keluarga', 'RUMAH_KOS')->count();

        $totalTagihanBulanDepan = ($jumlahKkBiasa * $rt->iuran_kk) + ($jumlahRumahKos * $rt->iuran_kos);

        // ⭐ BAGIAN RIWAYAT IURAN DIHAPUS KARENA ERROR KOLOM rt_id

        return Inertia::render('Bendahara/Pengaturan/Index', [
            'pengaturan' => [
                'nama_rt' => $rt->nama_rt,
                'nama_rw' => $rt->nama_rw,
                'alamat_sekretariat' => $rt->alamat_sekretariat,
                'iuran_kk' => (float) $rt->iuran_kk,
                'iuran_kos' => (float) $rt->iuran_kos,
                'metode_cash_aktif' => (bool) $rt->metode_cash_aktif,
                'metode_transfer_aktif' => (bool) $rt->metode_transfer_aktif,
                'metode_qris_aktif' => (bool) $rt->metode_qris_aktif,
                'bank_nama' => $rt->bank_nama,
                'bank_no_rekening' => $rt->bank_no_rekening,
                'bank_atas_nama' => $rt->bank_atas_nama,
                'qris_image_url' => $rt->qris_image_url,
                'qris_merchant_name' => $rt->qris_merchant_name,
            ],
            'statistik' => [
                'jumlah_kk_biasa' => $jumlahKkBiasa,
                'jumlah_rumah_kos' => $jumlahRumahKos,
                'total_kk' => $jumlahKkBiasa + $jumlahRumahKos,
                'total_tagihan_bulan_depan' => (float) $totalTagihanBulanDepan,
            ],
            'riwayat' => [], // ⭐ Dikosongkan agar React tidak error
        ]);
    }

    public function updateWilayah(Request $request)
    {
        $validated = $request->validate([
            'nama_rt' => 'required|string|max:100',
            'nama_rw' => 'nullable|string|max:100',
            'alamat_sekretariat' => 'nullable|string',
        ]);

        $rt = Rt::findOrFail(Auth::user()->rt_id);
        $rt->update([
            'nama_rt' => $validated['nama_rt'],
            'nama_rw' => $validated['nama_rw'] ?: null,
            'alamat_sekretariat' => $validated['alamat_sekretariat'] ?: null,
        ]);

        return back()->with('success', 'Info wilayah berhasil diupdate');
    }

    public function updateIuran(Request $request)
    {
        $validated = $request->validate([
            'iuran_kk' => 'required|numeric|min:1000|max:1000000',
            'iuran_kos' => 'required|numeric|min:1000|max:1000000',
            'alasan' => 'nullable|string|max:500',
        ]);

        $rt = Rt::findOrFail(Auth::user()->rt_id);
        
        $rt->update([
            'iuran_kk' => $validated['iuran_kk'],
            'iuran_kos' => $validated['iuran_kos'],
        ]);

        // ⭐ BAGIAN SIMPAN RIWAYAT DIHAPUS

        return back()->with('success', 'Iuran berhasil diubah.');
    }

    public function updateMetode(Request $request)
    {
        $validated = $request->validate([
            'metode_cash_aktif' => 'required|boolean',
            'metode_transfer_aktif' => 'required|boolean',
            'metode_qris_aktif' => 'required|boolean',
        ]);

        $rt = Rt::findOrFail(Auth::user()->rt_id);
        $rt->update($validated);
        
        return back()->with('success', 'Metode pembayaran diupdate');
    }

    public function updateDetail(Request $request)
    {
        $validated = $request->validate([
            'bank_nama' => 'nullable|string|max:50',
            'bank_no_rekening' => 'nullable|string|max:30',
            'bank_atas_nama' => 'nullable|string|max:100',
            'qris_merchant_name' => 'nullable|string|max:100',
            'qris_file' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
        ]);

        $rt = Rt::findOrFail(Auth::user()->rt_id);

        $data = [
            'bank_nama' => $validated['bank_nama'] ?: null,
            'bank_no_rekening' => $validated['bank_no_rekening'] ?: null,
            'bank_atas_nama' => $validated['bank_atas_nama'] ?: null,
            'qris_merchant_name' => $validated['qris_merchant_name'] ?: null,
        ];

        if ($request->hasFile('qris_file')) {
            if ($rt->qris_image_url) {
                Storage::disk('public')->delete($rt->qris_image_url);
            }
            $data['qris_image_url'] = $request->file('qris_file')->store('qris', 'public');
        }

        $rt->update($data);
        
        return back()->with('success', 'Detail pembayaran diupdate');
    }
}