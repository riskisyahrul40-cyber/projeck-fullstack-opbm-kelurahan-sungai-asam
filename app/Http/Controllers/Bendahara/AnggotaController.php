<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AnggotaController extends Controller
{
    public function store(Request $request, Keluarga $keluarga)
    {
        if ($keluarga->rt_id !== Auth::user()->rt_id) abort(403);

        $validated = $request->validate([
            'nik' => 'required|string|size:16|unique:anggota_keluarga,nik',
            'nama' => 'required|string|max:100',
            'hubungan' => 'required|in:ISTRI,SUAMI,ANAK,ORANG_TUA,FAMILI_LAIN,ANAK_KOS',
            'tgl_lahir' => 'nullable|date',
        ], [
            'nik.unique' => 'NIK ini sudah terdaftar di sistem.',
        ]);

        // ⭐ PERBAIKAN: Sesuaikan nilai 'peran' dengan ENUM di database Anda
        $peran = 'ANGGOTA'; // Default untuk Istri/Anak/Orang Tua
        if ($validated['hubungan'] === 'ANAK_KOS') {
            $peran = 'ANAK_KOS';
        }

        AnggotaKeluarga::create([
            'keluarga_id' => $keluarga->id,
            'nik'         => $validated['nik'],
            'nama'        => $validated['nama'],
            'hubungan'    => $validated['hubungan'], // Simpan hubungan asli (ISTRI, ANAK, dll)
            'peran'       => $peran, // Simpan peran sesuai ENUM database
            'tgl_lahir'   => $validated['tgl_lahir'] ?? null,
            'status'      => 'AKTIF',
        ]);

        return back()->with('success', 'Anggota keluarga berhasil ditambahkan.');
    }

    public function update(Request $request, $id)
    {
        $anggota = AnggotaKeluarga::findOrFail($id);
        if ($anggota->keluarga->rt_id !== Auth::user()->rt_id) abort(403);

        $validated = $request->validate([
            'nama' => 'required|string|max:100',
            'hubungan' => 'required|in:ISTRI,SUAMI,ANAK,ORANG_TUA,FAMILI_LAIN,ANAK_KOS',
            'tgl_lahir' => 'nullable|date',
        ]);

        // ⭐ PERBAIKAN: Sesuaikan nilai 'peran' dengan ENUM di database Anda
        $peran = 'ANGGOTA';
        if ($validated['hubungan'] === 'ANAK_KOS') {
            $peran = 'ANAK_KOS';
        } elseif ($validated['hubungan'] === 'KEPALA_KELUARGA') {
            $peran = 'KEPALA_KELUARGA';
        }

        $anggota->update([
            'nama' => $validated['nama'],
            'hubungan' => $validated['hubungan'],
            'peran' => $peran,
            'tgl_lahir' => $validated['tgl_lahir'] ?? null,
        ]);

        return back()->with('success', 'Data anggota berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $anggota = AnggotaKeluarga::findOrFail($id);
        if ($anggota->keluarga->rt_id !== Auth::user()->rt_id) abort(403);

        if ($anggota->peran === 'KEPALA_KELUARGA') {
            return back()->withErrors(['error' => 'Kepala Keluarga tidak bisa dihapus dari sini.']);
        }

        $anggota->delete();

        return back()->with('success', 'Anggota keluarga berhasil dihapus.');
    }
}