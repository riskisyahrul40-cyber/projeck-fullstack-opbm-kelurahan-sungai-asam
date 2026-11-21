<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            RtSeeder::class,
            KeluargaSeeder::class,
            PengaturanSeeder::class,
            PengumumanSeeder::class,
        ]);
    }
}