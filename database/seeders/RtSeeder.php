<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Rt;
use App\Models\User;
use App\Helpers\KodeAkunHelper;

class RtSeeder extends Seeder
{
    public function run(): void
    {
        $rtData = [
            ['kode' => '01', 'nama' => 'RT 01', 'rw' => 'RW 05', 'hp' => '082111111111', 'ketua' => 'Ahmad Ketua RT 01'],
            ['kode' => '02', 'nama' => 'RT 02', 'rw' => 'RW 05', 'hp' => '082222222222', 'ketua' => 'Budi Ketua RT 02'],
            ['kode' => '03', 'nama' => 'RT 03', 'rw' => 'RW 05', 'hp' => '082333333333', 'ketua' => 'Cahyo Ketua RT 03'],
        ];

        foreach ($rtData as $data) {
            $rt = Rt::updateOrCreate(
                ['kode_rt' => $data['kode']],
                [
                    'nama_rt' => $data['nama'],
                    'nama_rw' => $data['rw'],
                    'alamat_sekretariat' => 'Jl. Contoh No. ' . $data['kode'],
                    'no_hp' => $data['hp'],
                    'iuran_kk' => 20000,
                    'iuran_kos' => 20000,
                    'status' => 'AKTIF',
                ]
            );

            User::updateOrCreate(
                ['no_hp' => $data['hp']],
                [
                    'kode_akun' => KodeAkunHelper::forRt($data['kode'], 'admin', $rt->id),
                    'nama' => $data['ketua'],
                    'password' => Hash::make('password123'),
                    'role' => 'admin',
                    'jabatan' => 'Ketua RT',
                    'rt_id' => $rt->id,
                    'status' => 'AKTIF',
                ]
            );
        }

        $this->command->info('✅ 3 RT + Ketua RT dibuat.');
        $this->command->info('   RT 01: 082111111111 / password123');
        $this->command->info('   RT 02: 082222222222 / password123');
        $this->command->info('   RT 03: 082333333333 / password123');
    }
}