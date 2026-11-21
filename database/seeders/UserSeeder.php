<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['no_hp' => '081200000001'],
            [
                'kode_akun' => 'C-JBI-001',
                'nama' => 'Paguyuban OPBM Kota Jambi',
                'password' => Hash::make('password123'),
                'role' => 'paguyuban',
                'jabatan' => 'Admin Paguyuban',
                'status' => 'AKTIF',
            ]
        );

        $this->command->info('✅ User Seeder selesai.');
        $this->command->info('   Paguyuban: 081200000001 / password123');
    }
}