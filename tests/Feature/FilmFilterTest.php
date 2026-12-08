<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FilmFilterTest extends TestCase
{
    use RefreshDatabase;

    public function test_pencarian_film_tidak_peka_huruf_besar_kecil_dengan_ilike(): void
    {
        Film::create([
            'judul' => 'Pengabdi Setan 2',
            'genre' => 'Horor',
            'durasi_menit' => 119,
            'usia_rating' => '17+',
            'sinopsis' => 'Kisah lanjutan teror keluarga di rumah susun.',
            'status_tayang' => 'tayang',
        ]);

        Film::create([
            'judul' => 'Laskar Pelangi',
            'genre' => 'Drama',
            'durasi_menit' => 125,
            'usia_rating' => 'SU',
            'sinopsis' => 'Perjuangan sepuluh anak Belitung mengejar pendidikan.',
            'status_tayang' => 'tayang',
        ]);

        $response = $this->get(route('film.index', ['cari' => 'pengabdi']));

        $response->assertOk();
        $response->assertSee('Pengabdi Setan 2');
        $response->assertDontSee('Laskar Pelangi');
    }

    public function test_filter_rating_umur_dan_tanggal_tayang_berfungsi(): void
    {
        $filmCocok = Film::create([
            'judul' => 'Mencuri Raden Saleh',
            'genre' => 'Aksi',
            'durasi_menit' => 154,
            'usia_rating' => '13+',
            'sinopsis' => 'Sekelompok mahasiswa merencanakan pencurian lukisan bersejarah.',
            'status_tayang' => 'tayang',
        ]);

        $filmLain = Film::create([
            'judul' => 'Petualangan Sherina',
            'genre' => 'Keluarga',
            'durasi_menit' => 114,
            'usia_rating' => 'SU',
            'sinopsis' => 'Petualangan masa kecil penuh musik dan persahabatan.',
            'status_tayang' => 'tayang',
        ]);

        Jadwal::create([
            'film_id' => $filmCocok->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-20',
            'jam_mulai' => '19:00:00',
            'harga_tiket' => 50000.00,
            'total_kursi' => 40,
        ]);

        Jadwal::create([
            'film_id' => $filmLain->id,
            'nama_studio' => 'Studio 2',
            'tanggal' => '2026-12-25',
            'jam_mulai' => '14:00:00',
            'harga_tiket' => 45000.00,
            'total_kursi' => 40,
        ]);

        $response = $this->get(route('film.index', [
            'rating' => '13+',
            'tanggal' => '2026-12-20',
        ]));

        $response->assertOk();
        $response->assertSee('Mencuri Raden Saleh');
        $response->assertDontSee('Petualangan Sherina');
    }
}