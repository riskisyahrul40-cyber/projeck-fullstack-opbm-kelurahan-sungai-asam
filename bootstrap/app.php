<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RoleMiddleware;
use App\Http\Middleware\KepalaKeluargaMiddleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        
        // ⭐ TAMBAHAN: Kecualikan webhook Midtrans dari proteksi CSRF ⭐
        $middleware->validateCsrfTokens(except: [
            'midtrans/webhook',
        ]);

        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);

        $middleware->redirectUsersTo(function (Request $request) {
            $user = $request->user();
            if (!$user) return '/';

            return match ($user->role) {
                'paguyuban'    => '/admin/dashboard',
                'admin'        => '/bendahara/dashboard',
                'bendahara'    => '/bendahara/dashboard',
                'sekretaris'   => '/bendahara/dashboard',
                'petugas_cash' => '/bendahara/dashboard',
                'warga'        => '/warga/dashboard',
                default        => '/',
            };
        });

        $middleware->redirectGuestsTo('/login');

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'kepala_keluarga' => KepalaKeluargaMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();