<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use App\Models\AnggotaKeluarga;
use App\Models\User;
use App\Services\TagihanService;

class RegisterController extends Controller
{
    public function showRegisterForm()
    {
        return Inertia::render('Auth/Register');
    }

    public function cekNik(Request $request)
    {
        $request->validate([
            'nik' => 'required|digits:16',
        ], [
            'nik.digits' => 'NIK harus 16 digit angka',
        ]);

        $key = 'cekNik:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 10)) {
            return response()->json([
                'valid' => false,
                'pesan' => 'Terlalu banyak percobaan. Coba lagi 1 menit lagi.',
                'aksi' => 'rate_limit',
            ], 429);
        }
        RateLimiter::hit($key, 60);

        $nik = $request->nik;

        // Cari di anggota_keluarga beserta relasi keluarganya dan RT-nya
        $anggota = AnggotaKeluarga::where('nik', $nik)
            ->with('keluarga.rt') // ⭐ Tambahan .rt
            ->first();

        // KASUS 1: NIK tidak ada di sistem
        if (!$anggota) {
            return response()->json([
                'valid' => false,
                'pesan' => 'NIK belum terdaftar di sistem OPBM.',
                'detail' => 'Silakan hubungi Bendahara RT Anda untuk mendaftarkan NIK terlebih dahulu.',
                'aksi' => 'hubungi_rt',
                'kontak' => $this->getKontakBendahara(),
            ]);
        }

        // KASUS 2: KK nonaktif
        if ($anggota->keluarga->status !== 'AKTIF') {
            return response()->json([
                'valid' => false,
                'pesan' => 'Data keluarga Anda tidak aktif di sistem.',
                'detail' => 'Hubungi Bendahara RT Anda.',
                'aksi' => 'hubungi_rt',
                'kontak' => $this->getKontakBendahara(),
            ]);
        }

        $peranText = $this->getLabelPeran($anggota);

        // KASUS 3: Cek apakah NIK sudah punya akun
        $hasAkun = User::where('anggota_id', $anggota->id)->exists();

        if ($hasAkun) {
            return response()->json([
                'valid' => false,
                'pesan' => 'NIK ini sudah memiliki akun.',
                'detail' => "Terdaftar sebagai {$peranText}. Silakan login atau reset password.",
                'aksi' => 'login',
            ]);
        }

        // KASUS 4: NIK VALID (Belum punya akun, siap didaftarkan)
        return response()->json([
            'valid' => true,
            'nama' => $anggota->nama,
            'peran' => $anggota->peran,
            'hubungan' => $anggota->hubungan,
            'nama_kk' => $anggota->keluarga->nama_kk,
            'nama_rt' => $anggota->keluarga->rt->nama_rt ?? '-', // ⭐ Tambahan Data RT
            'tipe_keluarga' => $anggota->keluarga->tipe_keluarga,
            'pesan' => "Halo {$anggota->nama}!",
            'detail' => "Anda terdaftar sebagai {$peranText}.",
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'nik' => 'required|digits:16',
            'password' => [
                'required',
                'min:8',
                'confirmed',
                'regex:/[a-zA-Z]/',
                'regex:/[0-9]/',
            ],
            'no_hp' => 'nullable|regex:/^08\d{8,11}$/|unique:users,no_hp',
            'email' => 'nullable|email|unique:users,email',
        ], [
            'password.min' => 'Password minimal 8 karakter',
            'password.confirmed' => 'Konfirmasi password tidak cocok',
            'password.regex' => 'Password harus kombinasi huruf & angka',
            'no_hp.regex' => 'No HP harus format 08xxxxxxxxxx',
            'no_hp.unique' => 'No HP sudah dipakai akun lain',
            'email.email' => 'Format email tidak valid',
            'email.unique' => 'Email sudah dipakai akun lain',
        ]);

        $anggota = AnggotaKeluarga::where('nik', $validated['nik'])
            ->with('keluarga')
            ->first();

        if (!$anggota) {
            return back()->withErrors(['nik' => 'NIK belum terdaftar. Hubungi Bendahara RT.']);
        }

        if ($anggota->keluarga->status !== 'AKTIF') {
            return back()->withErrors(['nik' => 'Data tidak aktif. Hubungi Bendahara RT.']);
        }

        if (User::where('anggota_id', $anggota->id)->exists()) {
            return back()->withErrors(['nik' => 'NIK sudah punya akun. Silakan login.']);
        }

        // Buat user baru
        $user = User::create([
            'anggota_id' => $anggota->id,
            'nama' => null,
            'email' => $validated['email'] ?? null,
            'password' => Hash::make($validated['password']),
            'no_hp' => $validated['no_hp'] ?? null,
            'role' => 'warga',
            'status' => 'AKTIF',
        ]);

        // Auto-generate tagihan bulan ini untuk KK-nya (jika belum ada)
        $tagihanService = new TagihanService();
        $tagihanService->pastikanTagihanBulanIni($anggota->keluarga);

        // Auto-login
        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/warga/dashboard')
            ->with('success', 'Registrasi berhasil! Selamat datang di OPBM.');
    }

    private function getKontakBendahara(): ?array
    {
        $bendahara = User::where('role', 'bendahara')
            ->where('status', 'AKTIF')
            ->first();

        if (!$bendahara) {
            return null;
        }

        return [
            'nama' => $bendahara->nama,
            'no_hp' => $bendahara->no_hp,
        ];
    }

    /**
     * Label peran untuk pesan cek NIK
     */
    private function getLabelPeran(AnggotaKeluarga $anggota): string
    {
        $hubungan = strtolower($anggota->hubungan);
        
        if ($anggota->peran === 'KEPALA_KELUARGA') {
            return $anggota->keluarga->tipe_keluarga === 'RUMAH_KOS'
                ? "Pemilik Kos {$anggota->keluarga->nama_kk}"
                : "Kepala Keluarga {$anggota->keluarga->nama_kk}";
        }
        
        if ($anggota->peran === 'ANAK_KOS') {
            return "Anak Kos di {$anggota->keluarga->nama_kk}";
        }

        // Mengembalikan format: "Istri dari KK Bapak Adit"
        return ucfirst($hubungan) . " dari KK {$anggota->keluarga->nama_kk}";
    }
}