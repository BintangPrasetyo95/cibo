<?php

namespace Database\Seeders;

use App\Models\Film;
use App\Models\Jadwal;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class JadwalSeeder extends Seeder
{
    /**
     * Mengisi data contoh jadwal tayang yang realistis untuk film yang tersedia.
     */
    public function run(): void
    {
        $films = Film::orderBy('id')->get();
        if ($films->isEmpty()) {
            return;
        }

        $slot = [
            ['studio' => 'Studio 1', 'jam' => '13:00:00', 'harga' => 45000.00],
            ['studio' => 'Studio 2', 'jam' => '16:15:00', 'harga' => 50000.00],
            ['studio' => 'Studio Premiere', 'jam' => '19:30:00', 'harga' => 75000.00],
        ];

        $hariIni = Carbon::today();

        foreach ($films as $index => $film) {
            for ($hari = 0; $hari < 2; $hari++) {
                $tanggal = $hariIni->copy()->addDays($hari)->toDateString();
                $pilihan = $slot[($index + $hari) % count($slot)];

                Jadwal::firstOrCreate(
                    [
                        'film_id' => $film->id,
                        'nama_studio' => $pilihan['studio'],
                        'tanggal' => $tanggal,
                        'jam_mulai' => $pilihan['jam'],
                    ],
                    [
                        'harga_tiket' => $pilihan['harga'],
                        'total_kursi' => 40,
                    ]
                );
            }
        }
    }
}