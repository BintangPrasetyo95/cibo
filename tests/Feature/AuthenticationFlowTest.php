<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_login_dapat_dibuka_oleh_tamu(): void
    {
        $response = $this->get(route('login'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('auth/login'));
    }

    public function test_pengguna_dapat_masuk_dengan_kredensial_valid(): void
    {
        $email = 'pengguna.' . uniqid() . '@cibo.test';

        $user = User::factory()->create([
            'email' => $email,
            'password' => Hash::make('password123'),
        ]);

        $response = $this->post('/login', [
            'email' => $email,
            'password' => 'password123',
        ]);

        $response->assertRedirect(route('film.index'));
        $this->assertAuthenticatedAs($user);
    }

    public function test_masuk_gagal_jika_kata_sandi_salah(): void
    {
        $email = 'salah.' . uniqid() . '@cibo.test';

        $user = User::factory()->create([
            'email' => $email,
            'password' => Hash::make('password123'),
        ]);

        $response = $this->from(route('login'))->post('/login', [
            'email' => $email,
            'password' => 'katasandisalah',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_percobaan_masuk_dibatasi_setelah_terlalu_banyak_gagal(): void
    {
        $email = 'throttle.' . uniqid() . '@cibo.test';

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => $email,
                'password' => 'kata-sandi-salah',
            ])->assertSessionHasErrors();
        }

        $this->post('/login', [
            'email' => $email,
            'password' => 'kata-sandi-salah',
        ])->assertStatus(429);
    }

    public function test_halaman_register_dapat_dibuka_oleh_tamu(): void
    {
        $response = $this->get(route('register'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('auth/register'));
    }

    public function test_pendaftaran_akun_baru_berhasil_dan_langsung_masuk_ke_sistem(): void
    {
        $email = 'kasir.' . uniqid() . '@cibo.test';

        $response = $this->post('/register', [
            'name' => 'Calon Kasir Cibo',
            'email' => $email,
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('film.index'));

        $this->assertDatabaseHas('users', [
            'email' => $email,
        ]);

        $user = User::where('email', $email)->first();
        $this->assertAuthenticatedAs($user);
    }

    public function test_pendaftaran_selalu_menghasilkan_peran_kasir_walau_klien_mengirim_peran_admin(): void
    {
        $email = 'nakal.' . uniqid() . '@cibo.test';

        $response = $this->post('/register', [
            'name' => 'Pendaftar Nakal',
            'email' => $email,
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'peran' => 'admin',
        ]);

        $response->assertRedirect(route('film.index'));

        $this->assertDatabaseHas('users', ['email' => $email, 'peran' => 'kasir']);
        $this->assertDatabaseMissing('users', ['email' => $email, 'peran' => 'admin']);
    }

    public function test_pendaftaran_gagal_jika_konfirmasi_kata_sandi_tidak_cocok(): void
    {
        $email = 'gagal.' . uniqid() . '@cibo.test';

        $response = $this->from(route('register'))->post('/register', [
            'name' => 'Calon Kasir Gagal',
            'email' => $email,
            'password' => 'password123',
            'password_confirmation' => 'berbeda456',
        ]);

        $response->assertSessionHasErrors('password');
        $this->assertGuest();
    }

    public function test_tidak_ada_jalan_pintas_masuk_tanpa_kata_sandi(): void
    {
        foreach (['admin', 'kasir'] as $peran) {
            $this->get('/login-sebagai/' . $peran)->assertNotFound();
        }

        $this->assertGuest();
    }

    public function test_pengguna_dapat_keluar_sistem_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('film.index'));
        $this->assertGuest();
    }
}
