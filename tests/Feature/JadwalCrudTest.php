<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JadwalCrudTest extends TestCase
{
    use RefreshDatabase;

    private function buatFilmContoh(): Film
    {
        return Film::create([
            'judul' => 'Dune: Part Two',
            'genre' => 'Fiksi Ilmiah',
            'durasi_menit' => 166,
            'usia_rating' => '13+',
            'sinopsis' => 'Perjalanan Paul Atreides bersatu dengan bangsa Fremen.',
            'status_tayang' => 'tayang',
        ]);
    }

    public function test_tamu_dan_kasir_dapat_melihat_daftar_dan_rincian_jadwal(): void
    {
        $film = $this->buatFilmContoh();
        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-22',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 55000.00,
            'total_kursi' => 40,
        ]);

        $this->get(route('jadwal.index'))
            ->assertOk()
            ->assertSee('Dune: Part Two')
            ->assertSee('Studio 1');

        $this->get(route('jadwal.show', $jadwal))
            ->assertOk()
            ->assertSee('Studio 1');
    }

    public function test_admin_dapat_menambah_jadwal_baru_dengan_flash_sukses(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);
        $film = $this->buatFilmContoh();

        $response = $this->actingAs($admin)->post(route('jadwal.store'), [
            'film_id' => $film->id,
            'nama_studio' => 'Studio Premiere',
            'tanggal' => '2026-12-23',
            'jam_mulai' => '20:15',
            'harga_tiket' => 75000,
            'total_kursi' => 40,
        ]);

        $response->assertRedirect(route('jadwal.index'));
        $response->assertSessionHas('sukses');
        $this->assertDatabaseHas('jadwals', [
            'film_id' => $film->id,
            'nama_studio' => 'Studio Premiere',
        ]);
    }

    public function test_validasi_server_menolak_isian_jadwal_yang_keliru(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);

        $response = $this->actingAs($admin)
            ->from(route('jadwal.create'))
            ->post(route('jadwal.store'), [
                'film_id' => 99999,
                'nama_studio' => 'S1',
                'tanggal' => 'bukan-tanggal',
                'jam_mulai' => '99:99',
                'harga_tiket' => 1000,
                'total_kursi' => 2,
            ]);

        $response->assertRedirect(route('jadwal.create'));
        $response->assertSessionHasErrors([
            'film_id',
            'nama_studio',
            'tanggal',
            'harga_tiket',
            'total_kursi',
        ]);
    }

    public function test_admin_dapat_mengubah_dan_menghapus_jadwal(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);
        $film = $this->buatFilmContoh();
        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 2',
            'tanggal' => '2026-12-24',
            'jam_mulai' => '14:00:00',
            'harga_tiket' => 45000.00,
            'total_kursi' => 40,
        ]);

        $this->actingAs($admin)->put(route('jadwal.update', $jadwal), [
            'film_id' => $film->id,
            'nama_studio' => 'Studio 3 VIP',
            'tanggal' => '2026-12-24',
            'jam_mulai' => '16:30',
            'harga_tiket' => 65000,
            'total_kursi' => 30,
        ])->assertRedirect(route('jadwal.index'));

        $this->assertDatabaseHas('jadwals', [
            'id' => $jadwal->id,
            'nama_studio' => 'Studio 3 VIP',
        ]);

        $this->actingAs($admin)->delete(route('jadwal.destroy', $jadwal))
            ->assertRedirect(route('jadwal.index'));

        $this->assertDatabaseMissing('jadwals', ['id' => $jadwal->id]);
    }

    public function test_kasir_ditolak_403_saat_kelola_jadwal(): void
    {
        $kasir = User::factory()->create(['peran' => 'kasir']);
        $film = $this->buatFilmContoh();
        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-25',
            'jam_mulai' => '13:00:00',
            'harga_tiket' => 45000.00,
            'total_kursi' => 40,
        ]);

        $this->actingAs($kasir)->get(route('jadwal.create'))->assertForbidden();
        $this->actingAs($kasir)->post(route('jadwal.store'), [
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-25',
            'jam_mulai' => '15:00',
            'harga_tiket' => 45000,
            'total_kursi' => 40,
        ])->assertForbidden();
        $this->actingAs($kasir)->get(route('jadwal.edit', $jadwal))->assertForbidden();
        $this->actingAs($kasir)->delete(route('jadwal.destroy', $jadwal))->assertForbidden();
    }
}