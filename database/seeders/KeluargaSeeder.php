<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Rt;
use App\Models\Keluarga;
use App\Models\AnggotaKeluarga;
use App\Models\User;
use App\Helpers\KodeAkunHelper;

class KeluargaSeeder extends Seeder
{
    public function run(): void
    {
        $rt01 = Rt::where('kode_rt', '01')->first();

        if (!$rt01) {
            $this->command->error('❌ RT 01 belum dibuat.');
            return;
        }

        // ═══ KK 1: Samsul ═══
        $keluarga1 = Keluarga::updateOrCreate(
            ['nik_kk' => '1111111111111111'],
            [
                'rt_id' => $rt01->id,
                'nama_kk' => 'Samsul',
                'tipe_keluarga' => 'BIASA',
                'alamat' => 'Buluran Kenali Jambi',
                'no_hp' => '082356789076',
                'status' => 'AKTIF',
            ]
        );

        $anggota1 = AnggotaKeluarga::updateOrCreate(
            ['nik' => '1111111111111111'],
            [
                'keluarga_id' => $keluarga1->id,
                'nama' => 'Samsul',
                'hubungan' => 'KEPALA_KELUARGA',
                'peran' => 'KEPALA_KELUARGA',
                'status' => 'AKTIF',
            ]
        );

        User::updateOrCreate(
            ['anggota_id' => $anggota1->id],
            [
                'kode_akun' => KodeAkunHelper::forWarga('01', '1111111111111111'),
                'nama' => 'Samsul',
                'password' => Hash::make('password123'),
                'role' => 'warga',
                'rt_id' => $rt01->id,
                'status' => 'AKTIF',
            ]
        );

        // ═══ KK 2: pauzi ═══
        $keluarga2 = Keluarga::updateOrCreate(
            ['nik_kk' => '3333333333333333'],
            [
                'rt_id' => $rt01->id,
                'nama_kk' => 'pauzi',
                'tipe_keluarga' => 'BIASA',
                'alamat' => 'Jl. Penunjang, Limau Manis',
                'no_hp' => '0866666666666',
                'status' => 'AKTIF',
            ]
        );

        $anggota2 = AnggotaKeluarga::updateOrCreate(
            ['nik' => '3333333333333333'],
            [
                'keluarga_id' => $keluarga2->id,
                'nama' => 'pauzi',
                'hubungan' => 'KEPALA_KELUARGA',
                'peran' => 'KEPALA_KELUARGA',
                'status' => 'AKTIF',
            ]
        );

        User::updateOrCreate(
            ['anggota_id' => $anggota2->id],
            [
                'kode_akun' => KodeAkunHelper::forWarga('01', '3333333333333333'),
                'nama' => 'pauzi',
                'password' => Hash::make('password123'),
                'role' => 'warga',
                'rt_id' => $rt01->id,
                'status' => 'AKTIF',
            ]
        );

        $this->command->info('✅ 2 KK + 2 Warga dibuat.');
        $this->command->info('   Samsul: NIK 1111111111111111 / password123');
        $this->command->info('   pauzi:  NIK 3333333333333333 / password123');
    }
}