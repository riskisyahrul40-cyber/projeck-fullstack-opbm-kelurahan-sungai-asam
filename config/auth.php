<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Authentication Defaults
    |--------------------------------------------------------------------------
    |
    | Konfigurasi default untuk autentikasi. Kita pakai guard "web" dengan
    | provider "users" (model App\Models\User).
    |
    */

    'defaults' => [
        'guard' => env('AUTH_GUARD', 'web'),
        'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Authentication Guards
    |--------------------------------------------------------------------------
    |
    | Guard "web" pakai session driver — cocok untuk aplikasi berbasis
    | browser. Login via NIK / No HP → join ke tabel anggota_keluarga
    | atau cek langsung kolom no_hp di tabel users.
    |
    */

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | User Providers
    |--------------------------------------------------------------------------
    |
    | Provider "users" → pakai Eloquent model App\Models\User.
    | Model ini sudah dikustom (login pakai NIK / No HP, tanpa email).
    |
    */

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model' => env('AUTH_MODEL', App\Models\User::class),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Resetting Passwords
    |--------------------------------------------------------------------------
    |
    | Konfigurasi untuk reset password. Kita tidak pakai fitur reset via
    | email — sebagai gantinya pakai OTP WhatsApp atau reset manual
    | oleh Bendahara. Jadi bagian ini dibiarkan default.
    |
    */

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => env('AUTH_PASSWORD_RESET_TOKEN_TABLE', 'password_reset_tokens'),
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Password Confirmation Timeout
    |--------------------------------------------------------------------------
    |
    | Waktu (detik) sebelum konfirmasi password dianggap kadaluarsa.
    | Default: 3 jam (10800 detik).
    |
    */

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];