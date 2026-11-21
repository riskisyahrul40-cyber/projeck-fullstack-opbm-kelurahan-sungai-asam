<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class PengurusController extends Controller
{
    /**
     * 📋 List semua pengurus RT
     * Bisa diakses oleh: Admin, Bendahara, Sekretaris, Petugas Cash
     */
    public function index()
    {
        $rtId = Auth::user()->rt_id;

        $pengurus = User::where('rt_id', $rtId)
            ->whereIn('role', ['admin', 'bendahara', 'sekretaris', 'petugas_cash'])
            ->orderByRaw("FIELD(role, 'admin', 'bendahara', 'sekretaris', 'petugas_cash')")
            ->get()
            ->map(fn($u) => [
                'id' => $u->id,
                'nama' => $u->nama,
                'email' => $u->email,
                'no_hp' => $u->no_hp,
                'role' => $u->role,
                'status' => $u->status ?? 'AKTIF',
                'anggota_id' => $u->anggota_id,
            ]);

        return Inertia::render('Bendahara/Pengurus/Index', [
            'pengurus' => $pengurus
        ]);
    }

    /**
     * ➕ Form Tambah (Hanya Admin)
     */
    public function create()
    {
        return Inertia::render('Bendahara/Pengurus/Create');
    }

    /**
     * 💾 Simpan Pengurus Baru (Hanya Admin)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => 'nullable|email|unique:users,email',
            'no_hp' => 'required|string|max:15|unique:users,no_hp',
            'jabatan' => 'required|in:bendahara,sekretaris,petugas_cash',
            'password' => 'required|min:8',
        ]);

        $rt = Auth::user()->rt;
        
        // Buat Kode Akun Otomatis (Misal: B-01-BEN-001)
        $prefix = 'B-' . str_pad($rt->kode_rt, 2, '0', STR_PAD_LEFT) . '-' . strtoupper(substr($validated['jabatan'], 0, 3)) . '-';
        $count = User::where('rt_id', $rt->id)->where('role', $validated['jabatan'])->count() + 1;
        $kode_akun = $prefix . str_pad($count, 3, '0', STR_PAD_LEFT);

        User::create([
            'rt_id' => $rt->id,
            'kode_akun' => $kode_akun,
            'nama' => $validated['nama'],
            'email' => $validated['email'] ?? null,
            'no_hp' => $validated['no_hp'],
            'role' => $validated['jabatan'],
            'jabatan' => ucfirst($validated['jabatan']),
            'password' => Hash::make($validated['password']),
            'status' => 'AKTIF',
        ]);

        return back()->with('success', 'Akun pengurus berhasil ditambahkan.');
    }

    /**
     * 👁️ Detail Pengurus (Semua Role Bisa Akses)
     */
    public function show($id)
    {
        $rtId = Auth::user()->rt_id;
        
        // ⭐ PERBAIKAN: Menggunakan relasi 'anggota' bukan 'anggotaKeluarga'
        $user = User::where('rt_id', $rtId)
            ->with(['anggota.keluarga.rt'])
            ->findOrFail($id);

        return Inertia::render('Bendahara/Pengurus/Show', [
            'pengurus' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'email' => $user->email,
                'no_hp' => $user->no_hp,
                'role' => $user->role,
                'jabatan' => $user->jabatan,
                'status' => $user->status,
                'kode_akun' => $user->kode_akun,
                'foto_profil' => $user->foto_profil,
                'created_at' => $user->created_at->format('d M Y'),
                
                // ⭐ PERBAIKAN: Menggunakan $user->anggota
                'kependudukan' => $user->anggota ? [
                    'nik' => $user->anggota->nik,
                    'tgl_lahir' => $user->anggota->tgl_lahir,
                    'hubungan' => $user->anggota->hubungan,
                    'nama_kk' => $user->anggota->keluarga?->nama_kk,
                    'nik_kk' => $user->anggota->keluarga?->nik_kk,
                    'alamat' => $user->anggota->keluarga?->alamat,
                    'rt' => $user->anggota->keluarga?->rt?->nama_rt,
                ] : null,
            ]
        ]);
    }

    /**
     * ✏️ Update Data Pengurus (Hanya Admin)
     */
    public function update(Request $request, $id)
    {
        $user = User::where('rt_id', Auth::user()->rt_id)->findOrFail($id);

        $rules = [
            'nama' => 'required|string|max:100',
            'email' => 'nullable|email|unique:users,email,' . $id,
            'no_hp' => 'required|string|max:15|unique:users,no_hp,' . $id,
        ];

        if ($user->role !== 'admin') {
            $rules['jabatan'] = 'required|in:bendahara,sekretaris,petugas_cash';
        }

        $validated = $request->validate($rules);

        $dataToUpdate = [
            'nama' => $validated['nama'],
            'email' => $validated['email'] ?? null,
            'no_hp' => $validated['no_hp'],
        ];

        if ($user->role !== 'admin' && isset($validated['jabatan'])) {
            $dataToUpdate['role'] = $validated['jabatan'];
            $dataToUpdate['jabatan'] = ucfirst($validated['jabatan']);
        }

        $user->update($dataToUpdate);

        return back()->with('success', 'Data pengurus berhasil diperbarui.');
    }

    /**
     * 🔄 Toggle Status Aktif / Nonaktif (Hanya Admin)
     */
    public function toggleStatus($id)
    {
        $user = User::where('rt_id', Auth::user()->rt_id)->findOrFail($id);
        
        $user->update([
            'status' => $user->status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'
        ]);

        return back()->with('success', 'Status pengurus berhasil diubah.');
    }

    /**
     * 🔑 Reset Password Pengurus (Hanya Admin)
     */
    public function resetPassword(Request $request, $id)
    {
        $request->validate([
            'password' => 'required|min:8',
        ]);

        $user = User::where('rt_id', Auth::user()->rt_id)->findOrFail($id);
        
        $user->update([
            'password' => Hash::make($request->password),
        ]);

        return back()->with('success', 'Password berhasil direset menjadi: ' . $request->password);
    }

    /**
     * 🗑️ Hapus Pengurus (Hanya Admin)
     */
    public function destroy($id)
    {
        $user = User::where('rt_id', Auth::user()->rt_id)->findOrFail($id);
        
        // Cegah penghapusan diri sendiri (Ketua RT)
        if ($user->id === Auth::id()) {
            return back()->withErrors(['error' => 'Anda tidak bisa menghapus akun Anda sendiri.']);
        }

        $user->delete();

        return back()->with('success', 'Akun pengurus berhasil dihapus.');
    }
}