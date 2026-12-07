<?php

namespace App\Http\Middleware;

use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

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
        if ($user && $request->isMethod('GET') && ! $request->expectsJson() && $request->header('Purpose') !== 'prefetch') {
            foreach (['error', 'warning', 'success', 'info'] as $jenis) {
                $pesan = $request->session()->get($jenis);
                if (is_string($pesan) && $pesan !== '') {
                    Inertia::flash('hasilTindakan', ['jenis' => $jenis, 'pesan' => $pesan]);
                    break;
                }
            }

            $kataSandi = $request->session()->get('password_sementara');
            if (is_string($kataSandi) && $kataSandi !== '') {
                Inertia::flash('kataSandiSementara', $kataSandi);
            }
        }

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

        ];
    }
}
