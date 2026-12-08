<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database (Pertemuan 3 & 7).
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@cibo.test'],
            [
                'name' => 'Administrator CIBO',
                'password' => bcrypt('password'),
                'peran' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'kasir@cibo.test'],
            [
                'name' => 'Kasir Loket Bioskop',
                'password' => bcrypt('password'),
                'peran' => 'kasir',
            ]
        );

        $this->call([
            FilmSeeder::class,
            JadwalSeeder::class,
            PemesananSeeder::class,
        ]);
    }
}