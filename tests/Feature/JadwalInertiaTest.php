<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class JadwalInertiaTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_index_jadwal_disajikan_lewat_inertia_beserta_filter(): void
    {
        $film = Film::create([
            'judul' => 'Interstellar',
            'genre' => 'Fiksi Ilmiah',
            'durasi_menit' => 169,
            'usia_rating' => '13+',
            'sinopsis' => 'Misi penjelajahan luar angkasa mencari rumah baru manusia.',
            'status_tayang' => 'tayang',
        ]);

        Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio Premiere',
            'tanggal' => '2026-12-26',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 75000.00,
            'total_kursi' => 40,
        ]);

        Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-27',
            'jam_mulai' => '13:00:00',
            'harga_tiket' => 45000.00,
            'total_kursi' => 40,
        ]);

        $this->get(route('jadwal.index', ['studio' => 'premiere']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/index')
                ->has('jadwals.data', 1)
                ->where('jadwals.data.0.nama_studio', 'Studio Premiere')
                ->has('films')
                ->where('filters.studio', 'premiere')
                ->has('can.tambah')
            );
    }

    public function test_halaman_show_jadwal_mengirim_kursi_terisi_dan_relasi_film(): void
    {
        $film = Film::create([
            'judul' => 'Oppenheimer',
            'genre' => 'Biografi',
            'durasi_menit' => 180,
            'usia_rating' => '17+',
            'sinopsis' => 'Kisah fisikawan teoritis J. Robert Oppenheimer.',
            'status_tayang' => 'tayang',
        ]);

        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 2',
            'tanggal' => '2026-12-28',
            'jam_mulai' => '20:00:00',
            'harga_tiket' => 55000.00,
            'total_kursi' => 40,
        ]);

        Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'kode_booking' => 'CIBO-P5-001',
            'nomor_kursi' => 'B5',
            'nama_pemesan' => 'Nadia Putri',
            'total_bayar' => 55000.00,
            'status_bayar' => 'lunas',
        ]);

        $this->get(route('jadwal.show', $jadwal))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/show')
                ->where('jadwal.film.judul', 'Oppenheimer')
                ->where('kursiTerisi.0', 'B5')
                ->has('can.ubah')
                ->has('can.hapus')
            );
    }
}