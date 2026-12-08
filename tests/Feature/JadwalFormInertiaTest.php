<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class JadwalFormInertiaTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_create_dan_edit_jadwal_mengirim_props_inertia_lengkap(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);
        $film = Film::create([
            'judul' => 'The Batman',
            'genre' => 'Aksi',
            'durasi_menit' => 176,
            'usia_rating' => '13+',
            'sinopsis' => 'Penyelidikan misteri kejahatan di Kota Gotham.',
            'status_tayang' => 'tayang',
        ]);

        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-29',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 50000.00,
            'total_kursi' => 40,
        ]);

        $this->actingAs($admin)
            ->get(route('jadwal.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/create')
                ->has('films', 1)
            );

        $this->actingAs($admin)
            ->get(route('jadwal.edit', $jadwal))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/edit')
                ->where('jadwal.id', $jadwal->id)
                ->where('jadwal.nama_studio', 'Studio 1')
                ->has('films', 1)
            );
    }
}