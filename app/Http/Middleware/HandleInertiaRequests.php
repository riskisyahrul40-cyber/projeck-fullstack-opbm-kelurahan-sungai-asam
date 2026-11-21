<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Pengaturan;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),

            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'nama' => $user->nama,
                    'no_hp' => $user->no_hp ?? null,
                    'email' => $user->email ?? null,
                    'role' => $user->role,
                    'is_kk' => method_exists($user, 'isKepalaKeluarga') ? $user->isKepalaKeluarga() : false,
                    'foto_profil' => $user->foto_profil ?? null,
                ] : null,
            ],

            'pengaturan' => (function () {
                try {
                    $p = Pengaturan::current();
                    return [
                        'nama_rt' => $p->nama_rt,
                        'nama_rw' => $p->nama_rw,
                        'wilayah' => $p->wilayah(),
                    ];
                } catch (\Throwable $e) {
                    return [
                        'nama_rt' => 'RT',
                        'nama_rw' => null,
                        'wilayah' => 'RT',
                    ];
                }
            })(),

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'password_baru' => fn () => $request->session()->get('password_baru'),
                'nama_user' => fn () => $request->session()->get('nama_user'),
                'no_hp_user' => fn () => $request->session()->get('no_hp_user'),
                'wa_link' => fn () => $request->session()->get('wa_link'),
            ],
        ];
    }
}