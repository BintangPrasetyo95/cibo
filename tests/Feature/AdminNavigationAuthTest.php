<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminNavigationAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_menerima_auth_can_lengkap_di_halaman_film_tanpa_tertimpa(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);

        $this->actingAs($admin)
            ->get(route('film.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.can.kelolaFilm', true)
                ->where('auth.can.kelolaJadwal', true)
                ->where('auth.can.kelolaPemesanan', true)
                ->where('auth.can.melihatLaporan', true)
                ->where('can.tambah', true)
            );
    }

    public function test_kasir_tidak_menerima_izin_laporan_di_halaman_film(): void
    {
        $kasir = User::factory()->create(['peran' => 'kasir']);

        $this->actingAs($kasir)
            ->get(route('film.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.can.kelolaFilm', false)
                ->where('auth.can.kelolaJadwal', false)
                ->where('auth.can.kelolaPemesanan', true)
                ->where('auth.can.melihatLaporan', false)
                ->where('can.tambah', false)
            );
    }
}