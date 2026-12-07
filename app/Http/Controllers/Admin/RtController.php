<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class RtController extends Controller
{
    public function index()
    {
        $rts = Rt::query()
            ->orderBy('kode_rt')
            ->get()
            ->map(function ($rt) {
                $ketua = $rt->ketua;

                $kkCount = $rt->keluarga()
                    ->where('status', 'AKTIF')
                    ->count();

                $wargaCount = DB::table('anggota_keluarga')
                    ->join('keluarga', 'keluarga.id', '=', 'anggota_keluarga.keluarga_id')
                    ->where('keluarga.rt_id', $rt->id)
                    ->where('anggota_keluarga.status', 'AKTIF')
                    ->count();

                return [
                    'id' => $rt->id,
                    'kode_rt' => $rt->kode_rt,
                    'nama_rt' => $rt->nama_rt,
                    'nama_rw' => $rt->nama_rw,
                    'alamat_sekretariat' => $rt->alamat_sekretariat,
                    'no_hp' => $rt->no_hp,
                    'nama_ketua' => $ketua?->nama,
                    'no_hp_ketua' => $ketua?->no_hp,
                    'kode_akun_ketua' => $ketua?->kode_akun,
                    'iuran_kk' => (float) $rt->iuran_kk,
                    'iuran_kos' => (float) $rt->iuran_kos,
                    'status' => $rt->status,
                    'is_active' => $rt->status === 'AKTIF',
                    'warga_count' => $wargaCount,
                    'kk_count' => $kkCount,
                ];
            });

        return Inertia::render('Admin/Rt/Index', [
            'rts' => $rts,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Rt/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_rt' => 'required|string|max:10|unique:rt,kode_rt',
            'nama_rt' => 'required|string|max:100',
            'nama_rw' => 'nullable|string|max:100',
            'alamat_sekretariat' => 'nullable|string',
            'no_hp' => 'nullable|string|max:15',

            'nama_ketua' => 'required|string|max:100',
            'no_hp_ketua' => 'required|string|max:15|unique:users,no_hp',
            'email_ketua' => 'nullable|email|unique:users,email', // ⭐ Validasi Email
            'password_ketua' => 'required|min:8|confirmed',

            'iuran_kk' => 'required|numeric|min:1000',
            'iuran_kos' => 'required|numeric|min:1000',
        ], [
            'email_ketua.unique' => 'Email ini sudah digunakan oleh akun lain.',
            'email_ketua.email' => 'Format email tidak valid.',
        ]);

        // 1. Buat RT
        $rt = Rt::create([
            'kode_rt' => $validated['kode_rt'],
            'nama_rt' => $validated['nama_rt'],
            'nama_rw' => $validated['nama_rw'] ?? null,
            'alamat_sekretariat' => $validated['alamat_sekretariat'] ?? null,
            'no_hp' => $validated['no_hp'] ?? null,
            'iuran_kk' => $validated['iuran_kk'],
            'iuran_kos' => $validated['iuran_kos'],
            'status' => 'AKTIF',
        ]);

        // 2. Buat akun Ketua RT
        $kodeAkunKetua = 'B-'.str_pad($validated['kode_rt'], 2, '0', STR_PAD_LEFT).'-KET-001';

        User::create([
            'kode_akun' => $kodeAkunKetua,
            'rt_id' => $rt->id,
            'nama' => $validated['nama_ketua'],
            'no_hp' => $validated['no_hp_ketua'],
            'email' => $validated['email_ketua'] ?? null, // ⭐ Simpan Email
            'password' => Hash::make($validated['password_ketua']),
            'role' => 'admin',
            'jabatan' => 'Ketua RT',
            'status' => 'AKTIF',
        ]);

        return redirect()->route('admin.rt.index')
            ->with('success', 'RT '.$validated['nama_rt'].' berhasil ditambahkan');
    }

    public function show($id)
    {
        $rt = Rt::findOrFail($id);
        $ketua = $rt->ketua;

        $kkCount = $rt->keluarga()->where('status', 'AKTIF')->count();

        $wargaCount = DB::table('anggota_keluarga')
            ->join('keluarga', 'keluarga.id', '=', 'anggota_keluarga.keluarga_id')
            ->where('keluarga.rt_id', $rt->id)
            ->where('anggota_keluarga.status', 'AKTIF')
            ->count();

        $pengurusCount = User::where('rt_id', $rt->id)
            ->whereIn('role', ['bendahara', 'sekretaris', 'petugas_cash'])
            ->count();

        return Inertia::render('Admin/Rt/Show', [
            'rt' => [
                'id' => $rt->id,
                'kode_rt' => $rt->kode_rt,
                'nama_rt' => $rt->nama_rt,
                'nama_rw' => $rt->nama_rw,
                'alamat_sekretariat' => $rt->alamat_sekretariat,
                'no_hp' => $rt->no_hp,
                'nama_ketua' => $ketua?->nama,
                'no_hp_ketua' => $ketua?->no_hp,
                'email_ketua' => $ketua?->email, // ⭐
                'kode_akun_ketua' => $ketua?->kode_akun,
                'iuran_kk' => (float) $rt->iuran_kk,
                'iuran_kos' => (float) $rt->iuran_kos,
                'status' => $rt->status,
                'is_active' => $rt->status === 'AKTIF',
                'warga_count' => $wargaCount,
                'kk_count' => $kkCount,
                'pengurus_count' => $pengurusCount,
                'riwayat_setoran' => $rt->setoranRt()->latest('bulan')->limit(12)->get()->map(fn (SetoranRt $setoran) => [
                    'id' => $setoran->id,
                    'bulan_label' => $setoran->bulanLabel(),
                    'tgl_setor' => $setoran->tgl_setor?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                    'total_disetor' => (float) $setoran->total_disetor,
                    'nominal_diterima' => $setoran->nominalDiterima(),
                    'status' => $setoran->status,
                ]),
            ],
        ]);
    }

    public function edit($id)
    {
        $rt = Rt::findOrFail($id);
        $ketua = $rt->ketua;

        return Inertia::render('Admin/Rt/Edit', [
            'rt' => [
                'id' => $rt->id,
                'kode_rt' => $rt->kode_rt,
                'nama_rt' => $rt->nama_rt,
                'nama_rw' => $rt->nama_rw,
                'alamat_sekretariat' => $rt->alamat_sekretariat,
                'no_hp' => $rt->no_hp,
                'nama_ketua' => $ketua?->nama,
                'no_hp_ketua' => $ketua?->no_hp,
                'email_ketua' => $ketua?->email, // ⭐
                'iuran_kk' => (float) $rt->iuran_kk,
                'iuran_kos' => (float) $rt->iuran_kos,
                'status' => $rt->status,
            ],
        ]);
    }

    public function update(Request $request, $id)
    {
        $rt = Rt::findOrFail($id);
        $ketua = User::where('rt_id', $rt->id)->where('role', 'admin')->first();

        $validated = $request->validate([
            'kode_rt' => 'required|string|max:10|unique:rt,kode_rt,'.$id,
            'nama_rt' => 'required|string|max:100',
            'nama_rw' => 'nullable|string|max:100',
            'alamat_sekretariat' => 'nullable|string',
            'no_hp' => 'nullable|string|max:15',
            'nama_ketua' => 'required|string|max:100',
            'no_hp_ketua' => 'required|string|max:15|unique:users,no_hp,'.($ketua ? $ketua->id : 'NULL'),
            'email_ketua' => 'nullable|email|unique:users,email,'.($ketua ? $ketua->id : 'NULL'), // ⭐ Validasi Email Edit
            'iuran_kk' => 'required|numeric|min:1000',
            'iuran_kos' => 'required|numeric|min:1000',
        ]);

        // Update RT
        $rt->update([
            'kode_rt' => $validated['kode_rt'],
            'nama_rt' => $validated['nama_rt'],
            'nama_rw' => $validated['nama_rw'] ?? null,
            'alamat_sekretariat' => $validated['alamat_sekretariat'] ?? null,
            'no_hp' => $validated['no_hp'] ?? null,
            'iuran_kk' => $validated['iuran_kk'],
            'iuran_kos' => $validated['iuran_kos'],
        ]);

        // Update akun Ketua RT juga
        if ($ketua) {
            $ketua->update([
                'nama' => $validated['nama_ketua'],
                'no_hp' => $validated['no_hp_ketua'],
                'email' => $validated['email_ketua'] ?? null, // ⭐ Update Email
            ]);
        }

        return redirect()->route('admin.rt.index')
            ->with('success', 'Data RT berhasil diupdate');
    }

    public function destroy(string $id): RedirectResponse
    {
        $dihapus = DB::transaction(function () use ($id) {
            $rt = Rt::lockForUpdate()->findOrFail($id);
            if ($rt->setoranRt()->exists()) {
                return false;
            }

            User::where('rt_id', $rt->id)->delete();
            $rt->delete();

            return true;
        });

        if (! $dihapus) {
            return back()->with('error', 'RT ini memiliki riwayat setoran. Nonaktifkan RT untuk menyimpan riwayatnya.');
        }

        return redirect()->route('admin.rt.index')
            ->with('success', 'RT berhasil dihapus');
    }

    public function toggleStatus($id)
    {
        $rt = Rt::findOrFail($id);
        $rt->status = $rt->status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
        $rt->save();

        return back()->with('success', 'Status RT berhasil diubah');
    }

    public function resetPassword(Request $request, $id)
    {
        $request->validate([
            'password_baru' => 'required|min:8',
        ]);

        $ketua = User::where('rt_id', $id)->where('role', 'admin')->first();

        if (! $ketua) {
            return back()->withErrors(['error' => 'Akun Ketua RT tidak ditemukan di sistem.']);
        }

        $ketua->update([
            'password' => Hash::make($request->password_baru),
        ]);

        return back()->with('success', 'Kata sandi Ketua RT berhasil direset.')
            ->with('password_sementara', $request->password_baru);
    }
}
