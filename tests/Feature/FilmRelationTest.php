<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Carbon\CarbonInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FilmRelationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $film = Film::create([
            'judul' => 'Pengabdi Setan 2',
            'genre' => 'Horor',
            'durasi_menit' => 119,
            'usia_rating' => '17+',
            'sinopsis' => 'Kisah teror keluarga di rumah susun.',
            'status_tayang' => 'tayang',
        ]);

        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-22',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 50000.00,
            'total_kursi' => 40,
        ]);

        Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'kode_booking' => 'CIBO-TEST-001',
            'nomor_kursi' => 'A1',
            'nama_pemesan' => 'Andi Pratama',
            'total_bayar' => 50000.00,
            'status_bayar' => 'lunas',
        ]);
    }

    public function test_relasi_film_memiliki_banyak_jadwal(): void
    {
        $film = Film::with('jadwals')->first();

        $this->assertNotNull($film);
        $this->assertTrue($film->jadwals->isNotEmpty());
        $this->assertInstanceOf(Jadwal::class, $film->jadwals->first());
    }

    public function test_relasi_jadwal_milik_satu_film_dan_memiliki_banyak_pemesanan(): void
    {
        $jadwal = Jadwal::with(['film', 'pemesanans'])->first();

        $this->assertNotNull($jadwal);
        $this->assertInstanceOf(Film::class, $jadwal->film);
        $this->assertInstanceOf(CarbonInterface::class, $jadwal->tanggal);
        $this->assertTrue($jadwal->pemesanans->isNotEmpty());
    }

    public function test_relasi_pemesanan_milik_satu_jadwal(): void
    {
        $pemesanan = Pemesanan::with('jadwal.film')->first();

        $this->assertNotNull($pemesanan);
        $this->assertInstanceOf(Jadwal::class, $pemesanan->jadwal);
        $this->assertInstanceOf(Film::class, $pemesanan->jadwal->film);
    }

    public function test_pencarian_case_insensitive_postgresql_ilike(): void
    {
        $hasil = Film::where('judul', 'ILIKE', '%pengabdi%')->get();

        $this->assertTrue($hasil->isNotEmpty());
        $this->assertStringContainsStringIgnoringCase('pengabdi', $hasil->first()->judul);
    }
}