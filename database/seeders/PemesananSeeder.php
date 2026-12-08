<?php

namespace Database\Seeders;

use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Database\Seeder;

class PemesananSeeder extends Seeder
{
    /**
     * Mengisi data contoh pemesanan kursi A1-D10 tanpa kursi ganda per jadwal.
     */
    public function run(): void
    {
        $kasir = User::where('email', 'kasir@cibo.test')->first();
        $jadwals = Jadwal::orderBy('id')->take(6)->get();

        if ($jadwals->isEmpty()) {
            return;
        }

        $daftarNama = [
            'Andi Pratama',
            'Siti Rahmawati',
            'Budi Santoso',
            'Nadia Putri',
            'Rizky Hidayat',
            'Dewi Lestari',
        ];

        $daftarKursi = ['A1', 'A2', 'B5', 'C4'];
        $nomorUrut = 1;

        foreach ($jadwals as $idx => $jadwal) {
            foreach (array_slice($daftarKursi, 0, 3) as $kursiIdx => $kursi) {
                $kode = sprintf('CIBO-%04d', $nomorUrut);
                $status = ($idx === 0 && $kursiIdx === 2) ? 'batal' : 'lunas';

                Pemesanan::firstOrCreate(
                    ['kode_booking' => $kode],
                    [
                        'jadwal_id' => $jadwal->id,
                        'user_id' => $kasir?->id,
                        'nomor_kursi' => $kursi,
                        'nama_pemesan' => $daftarNama[($idx + $kursiIdx) % count($daftarNama)],
                        'total_bayar' => $jadwal->harga_tiket,
                        'status_bayar' => $status,
                    ]
                );

                $nomorUrut++;
            }
        }
    }
}