<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use App\Models\User;
use App\Models\AnggotaKeluarga;
use App\Services\TagihanService;

class LoginController extends Controller
{
    /**
     * Tampilkan halaman login
     */
    public function showLoginForm()
    {
        return Inertia::render('Auth/Login');
    }

    /**
     * Proses login — handle semua role:
     * - paguyuban (C) → /admin/dashboard
     * - admin (B, Ketua RT) → /bendahara/dashboard
     * - bendahara, sekretaris, petugas_cash → /bendahara/dashboard
     * - warga (A) → /warga/dashboard
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'identifier' => 'required|string',
            'password' => 'required|string',
        ], [
            'identifier.required' => 'NIK / No HP / Email wajib diisi',
            'password.required' => 'Password wajib diisi',
        ]);

        $identifier = trim($credentials['identifier']);
        $key = 'login:' . $identifier;

        // Rate limit: max 5x per 15 menit
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            return back()->withErrors([
                'identifier' => "Terlalu banyak percobaan. Coba lagi dalam {$seconds} detik.",
            ]);
        }

        // ⭐ Cari user (NIK, No HP, atau Email)
        $user = $this->findUserByIdentifier($identifier);

        if (!$user) {
            RateLimiter::hit($key, 900);
            return back()->withErrors([
                'identifier' => 'NIK / No HP / Email atau password salah.',
            ])->withInput();
        }

        // Cek lockout
        if ($user->locked_until && $user->locked_until->isFuture()) {
            $sisa = now()->diffInMinutes($user->locked_until);
            return back()->withErrors([
                'identifier' => "Akun terkunci. Coba lagi dalam {$sisa} menit.",
            ]);
        }

        // Cek status user
        if ($user->status !== 'AKTIF') {
            return back()->withErrors([
                'identifier' => 'Akun tidak aktif. Hubungi pengurus.',
            ]);
        }

        // Cek status KK (khusus warga)
        if ($user->role === 'warga' && $user->anggota?->keluarga?->status !== 'AKTIF') {
            return back()->withErrors([
                'identifier' => 'Data keluarga tidak aktif. Hubungi Ketua RT.',
            ]);
        }

        // ⭐ Attempt login
        if (Auth::attempt(
            ['id' => $user->id, 'password' => $credentials['password']],
            $request->boolean('remember')
        )) {
            $user->update(['failed_attempts' => 0, 'locked_until' => null]);
            RateLimiter::clear($key);
            $request->session()->regenerate();

            // Auto-generate tagihan bulan ini untuk warga
            if ($user->role === 'warga' && $user->keluarga) {
                try {
                    $tagihanService = new TagihanService();
                    $tagihanService->pastikanTagihanBulanIni($user->keluarga);
                } catch (\Throwable $e) {
                    // Skip kalau error
                }
            }

            // ⭐ REDIRECT BERDASARKAN ROLE
            return match ($user->role) {
                'paguyuban'    => redirect()->intended('/admin/dashboard'),
                'admin'        => redirect()->intended('/bendahara/dashboard'),
                'bendahara'    => redirect()->intended('/bendahara/dashboard'),
                'sekretaris'   => redirect()->intended('/bendahara/dashboard'),
                'petugas_cash' => redirect()->intended('/bendahara/dashboard'),
                'warga'        => redirect()->intended('/warga/dashboard'),
                default        => redirect('/'),
            };
        }

        // Password salah
        RateLimiter::hit($key, 900);
        $user->increment('failed_attempts');
        if ($user->failed_attempts >= 5) {
            $user->update(['locked_until' => now()->addMinutes(15)]);
        }

        return back()->withErrors([
            'identifier' => 'NIK / No HP / Email atau password salah.',
        ])->withInput();
    }

    /**
     * Logout
     */
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/login');
    }

    /**
     * Tampilkan form lupa password
     */
    public function showForgotForm()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    /**
     * Reset password otomatis
     */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'identifier' => 'required|string',
        ], [
            'identifier.required' => 'Masukkan NIK, No HP, atau Email',
        ]);

        $identifier = trim($request->input('identifier'));

        $user = $this->findUserByIdentifier($identifier);

        if (!$user) {
            return back()->withErrors([
                'identifier' => 'NIK / No HP / Email tidak terdaftar di sistem. Hubungi Ketua RT.',
            ])->withInput();
        }

        if ($user->status !== 'AKTIF') {
            return back()->withErrors([
                'identifier' => 'Akun tidak aktif. Hubungi pengurus.',
            ]);
        }

        $passwordBaru = $this->generatePassword();

        $user->password = Hash::make($passwordBaru);
        $user->failed_attempts = 0;
        $user->locked_until = null;
        $user->save();

        session()->flash('password_baru', $passwordBaru);
        session()->flash('nama_user', $user->nama);

        if ($user->no_hp) {
            $noHpFormat = preg_replace('/^0/', '62', $user->no_hp);
            $pesan = "🔑 *Reset Password OPBM*\n\n"
                . "Halo {$user->nama},\n\n"
                . "Password baru Anda: *{$passwordBaru}*\n\n"
                . "Segera login dan ganti password di menu Profil.\n\n"
                . "_Pesan otomatis dari sistem OPBM_";
            session()->flash('wa_link', 'https://wa.me/' . $noHpFormat . '?text=' . urlencode($pesan));
        }

        return back()->with('success', 'Password baru berhasil dibuat!');
    }

    /**
     * Cari user berdasarkan:
     * - NIK 16 digit → cek via relasi anggota_keluarga
     * - Format Email → cek kolom email
     * - Selain itu → cek sebagai No HP
     */
    private function findUserByIdentifier(string $identifier): ?User
    {
        // 1. Cek NIK 16 digit (hanya angka & panjang 16)
        if (preg_match('/^\d{16}$/', $identifier)) {
            return User::whereHas('anggota', function ($q) use ($identifier) {
                $q->where('nik', $identifier);
            })->with('anggota.keluarga')->first();
        }

        // 2. Cek Email (mengandung karakter '@')
        if (filter_var($identifier, FILTER_VALIDATE_EMAIL)) {
            return User::where('email', $identifier)->with('anggota.keluarga')->first();
        }

        // 3. Cek No HP (default)
        return User::where('no_hp', $identifier)->with('anggota.keluarga')->first();
    }

    /**
     * Generate password random 8 karakter
     */
    private function generatePassword(int $length = 8): string
    {
        $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        $password = '';
        for ($i = 0; $i < $length; $i++) {
            $password .= $chars[random_int(0, strlen($chars) - 1)];
        }
        return $password;
    }
}