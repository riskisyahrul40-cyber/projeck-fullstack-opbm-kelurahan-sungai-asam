<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;

class KeluargaController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $rtId = $user->rt_id;

        $query = Keluarga::where('rt_id', $rtId)
            ->withCount('anggota as jumlah_anggota');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nama_kk', 'like', "%{$s}%")
                    ->orWhere('nik_kk', 'like', "%{$s}%")
                    ->orWhere('no_hp', 'like', "%{$s}%");
            });
        }

        if ($request->filled('tipe')) {
            $query->where('tipe_keluarga', $request->tipe);
        }

        $keluargas = $query->orderBy('nama_kk')->paginate(15)->withQueryString();

        $stats = [
            'total_kk' => Keluarga::where('rt_id', $rtId)->where('status', 'AKTIF')->count(),
            'total_warga' => AnggotaKeluarga::whereHas('keluarga', function ($q) use ($rtId) {
                $q->where('rt_id', $rtId);
            })->where('status', 'AKTIF')->count(),
            'kk_biasa' => Keluarga::where('rt_id', $rtId)->where('tipe_keluarga', 'BIASA')->where('status', 'AKTIF')->count(),
            'kk_kos' => Keluarga::where('rt_id', $rtId)->where('tipe_keluarga', 'RUMAH_KOS')->where('status', 'AKTIF')->count(),
            'kk_usaha' => Keluarga::where('rt_id', $rtId)->where('tipe_keluarga', 'PELAKU_USAHA')->where('status', 'AKTIF')->count(),
        ];

        return Inertia::render('Bendahara/Keluarga/Index', [
            'keluargas' => $keluargas,
            'filters' => $request->only(['search', 'tipe']),
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        return Inertia::render('Bendahara/Keluarga/Create');
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $rtId = $user->rt_id;

        $validated = $request->validate([
            'nik' => 'required|string|size:16|unique:keluarga,nik_kk|unique:anggota_keluarga,nik',
            'nama' => 'required|string|max:100',
            'tipe_keluarga' => 'required|in:BIASA,RUMAH_KOS,PELAKU_USAHA',
            'alamat' => 'required|string|max:255',
            'rw' => 'nullable|string|max:10',
            'no_hp' => 'nullable|string|max:15',
            'email' => 'nullable|email|unique:users,email',
            'catatan' => 'nullable|string',
            'kepala_tgl_lahir' => 'nullable|date',
        ], [
            'nik.unique' => 'NIK ini sudah terdaftar di sistem.',
            'email.unique' => 'Email ini sudah digunakan oleh akun lain.',
        ]);

        $keluargaLain = Keluarga::where('nik_kk', $validated['nik'])
            ->where('rt_id', '!=', $rtId)
            ->with('rt')
            ->first();
        if ($keluargaLain) {
            $namaRt = $keluargaLain->rt?->nama_rt ?? 'RT lain';

            return back()->withErrors([
                'nik' => "NIK ini sudah terdaftar di {$namaRt}.",
            ]);
        }

        DB::beginTransaction();
        try {
            $keluarga = Keluarga::create([
                'rt_id' => $rtId,
                'nik_kk' => $validated['nik'],
                'nama_kk' => $validated['nama'],
                'tipe_keluarga' => $validated['tipe_keluarga'],
                'alamat' => $validated['alamat'],
                'rw' => $validated['rw'] ?? null,
                'no_hp' => $validated['no_hp'] ?? null,
                'catatan' => $validated['catatan'] ?? null,
                'status' => 'AKTIF',
            ]);

            AnggotaKeluarga::create([
                'keluarga_id' => $keluarga->id,
                'nik' => $validated['nik'],
                'nama' => $validated['nama'],
                'hubungan' => 'KEPALA_KELUARGA',
                'peran' => 'KEPALA_KELUARGA',
                'tgl_lahir' => $validated['kepala_tgl_lahir'] ?? null,
                'status' => 'AKTIF',
            ]);

            DB::commit();

            return redirect()->route('bendahara.keluarga.show', $keluarga->id)
                ->with('success', 'Kepala Keluarga berhasil ditambahkan. Silakan tambah anggota keluarga.');

        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors(['error' => 'Terjadi kesalahan: '.$e->getMessage()]);
        }
    }

    public function show(Keluarga $keluarga)
    {
        $user = Auth::user();
        if ($keluarga->rt_id !== $user->rt_id) {
            abort(403, 'Anda tidak berhak melihat data RT lain.');
        }

        $keluarga->load(['anggota' => function ($q) {
            $q->orderByRaw("FIELD(hubungan, 'KEPALA_KELUARGA', 'ISTRI', 'ANAK', 'LAINNYA')")
                ->orderBy('tgl_lahir');
        }]);

        return Inertia::render('Bendahara/Keluarga/Show', [
            'keluarga' => $keluarga,
            'canResetPassword' => in_array($user->role, ['admin', 'bendahara'], true),
            'anggotaDenganAkun' => User::where('role', 'warga')
                ->where('status', 'AKTIF')
                ->whereIn('anggota_id', $keluarga->anggota->modelKeys())
                ->pluck('anggota_id'),
        ]);
    }

    public function edit(Keluarga $keluarga)
    {
        $user = Auth::user();
        if ($keluarga->rt_id !== $user->rt_id) {
            abort(403);
        }

        return Inertia::render('Bendahara/Keluarga/Edit', [
            'keluarga' => $keluarga,
        ]);
    }

    public function update(Request $request, Keluarga $keluarga)
    {
        $user = Auth::user();
        if ($keluarga->rt_id !== $user->rt_id) {
            abort(403);
        }

        $validated = $request->validate([
            'nama_kk' => 'required|string|max:100',
            'tipe_keluarga' => 'required|in:BIASA,RUMAH_KOS,PELAKU_USAHA',
            'alamat' => 'required|string|max:255',
            'rw' => 'nullable|string|max:10',
            'no_hp' => 'nullable|string|max:15',
            'catatan' => 'nullable|string',
            'status' => 'required|in:AKTIF,NONAKTIF,PINDAH',
        ]);

        $keluarga->update($validated);

        if ($keluarga->wasChanged('nama_kk')) {
            $kepala = $keluarga->anggota()->where('peran', 'KEPALA_KELUARGA')->first();
            if ($kepala) {
                $kepala->update(['nama' => $validated['nama_kk']]);
            }
            User::where('anggota_id', $kepala?->id)->update(['nama' => $validated['nama_kk']]);
        }

        return redirect()->route('bendahara.keluarga.show', $keluarga->id)
            ->with('success', 'Data keluarga berhasil diperbarui');
    }

    public function destroy(Keluarga $keluarga)
    {
        $user = Auth::user();
        if ($keluarga->rt_id !== $user->rt_id) {
            abort(403);
        }

        DB::beginTransaction();
        try {
            $keluarga = Keluarga::lockForUpdate()->findOrFail($keluarga->id);
            if ($keluarga->iuran()->termasukDibatalkan()->exists()) {
                DB::rollBack();

                return back()->with('error', 'Data keluarga memiliki riwayat iuran dan tidak dapat dihapus.');
            }

            $anggotaIds = $keluarga->anggota()->pluck('id')->toArray();
            User::whereIn('anggota_id', $anggotaIds)->delete();

            $keluarga->anggota()->delete();
            $keluarga->delete();

            DB::commit();

            return redirect()->route('bendahara.keluarga.index')
                ->with('success', 'Keluarga berhasil dihapus');

        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors(['error' => 'Gagal menghapus: '.$e->getMessage()]);
        }
    }

    public function cekNik(Request $request)
    {
        $request->validate(['nik' => 'required|string|size:16']);

        $user = Auth::user();
        $rtId = $user->rt_id;
        $nik = $request->nik;

        $keluarga = Keluarga::where('nik_kk', $nik)->with('rt.ketua')->first();
        if ($keluarga) {
            return response()->json([
                'status' => 'TERDAFTAR_KK',
                'message' => 'NIK ini terdaftar sebagai Kepala Keluarga',
                'data' => [
                    'nama' => $keluarga->nama_kk,
                    'rt' => $keluarga->rt?->nama_rt,
                    'rw' => $keluarga->rt?->nama_rw ?? $keluarga->rw,
                    'sama_rt' => $keluarga->rt_id === $rtId,
                    'nama_ketua' => $keluarga->rt?->ketua?->nama,
                ],
            ]);
        }

        $anggota = AnggotaKeluarga::where('nik', $nik)->with(['keluarga.rt.ketua'])->first();
        if ($anggota) {
            $keluarga = $anggota->keluarga;

            return response()->json([
                'status' => 'TERDAFTAR_ANGGOTA',
                'message' => 'NIK ini terdaftar sebagai anggota keluarga',
                'data' => [
                    'nama' => $anggota->nama,
                    'hubungan' => $anggota->hubungan,
                    'nama_kk' => $keluarga?->nama_kk,
                    'rt' => $keluarga?->rt?->nama_rt,
                    'rw' => $keluarga?->rt?->nama_rw ?? $keluarga?->rw,
                    'sama_rt' => $keluarga?->rt_id === $rtId,
                    'nama_ketua' => $keluarga?->rt?->ketua?->nama,
                ],
            ]);
        }

        return response()->json([
            'status' => 'TERSEDIA',
            'message' => 'NIK belum terdaftar. Aman untuk digunakan.',
            'data' => null,
        ]);
    }

    public function resetPassword(Request $request, Keluarga $keluarga): RedirectResponse
    {
        abort_unless($request->user()->rt_id && $request->user()->rt_id === $keluarga->rt_id, 403);

        $validated = $request->validate(['anggota_id' => ['sometimes', 'required', 'uuid']]);
        $anggota = $keluarga->anggota()
            ->when(isset($validated['anggota_id']),
                fn ($query) => $query->whereKey($validated['anggota_id']),
                fn ($query) => $query->where('peran', 'KEPALA_KELUARGA'))
            ->firstOrFail();

        $user = User::where('anggota_id', $anggota->id)
            ->where('role', 'warga')
            ->where('status', 'AKTIF')
            ->first();

        if (! $user) {
            return back()->with('error', 'Anggota ini belum memiliki akun warga yang aktif.');
        }

        $newPassword = Str::random(16);
        $user->forceFill([
            'password' => Hash::make($newPassword),
            'failed_attempts' => 0,
            'locked_until' => null,
            'remember_token' => Str::random(60),
        ])->save();

        return back()->with('success', "Kata sandi {$anggota->nama} berhasil direset.")
            ->with('password_sementara', $newPassword);
    }
}
