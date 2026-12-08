<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PemesananDanLaporanTest extends TestCase
{
    use RefreshDatabase;

    private function buatJadwalContoh(): Jadwal
    {
        $film = Film::create([
            'judul' => 'Dune: Part Two',
            'genre' => 'Fiksi Ilmiah',
            'durasi_menit' => 166,
            'usia_rating' => '13+',
            'sinopsis' => 'Perjalanan Paul Atreides di planet gurun Arrakis.',
            'status_tayang' => 'tayang',
        ]);

        return Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio Premiere',
            'tanggal' => '2026-12-30',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 75000.00,
            'total_kursi' => 40,
        ]);
    }

    public function test_tamu_dialihkan_ke_login_saat_mengakses_pemesanan_atau_laporan(): void
    {
        $this->get(route('pemesanan.index'))->assertRedirect(route('login'));
        $this->get(route('laporan.index'))->assertRedirect(route('login'));
    }

    public function test_kasir_dapat_memesan_kursi_dan_server_mencegah_double_booking(): void
    {
        $kasir = User::factory()->create(['peran' => 'kasir']);
        $jadwal = $this->buatJadwalContoh();

        $this->actingAs($kasir)
            ->post(route('pemesanan.store'), [
                'jadwal_id' => $jadwal->id,
                'nama_pemesan' => 'Rizky Hidayat',
                'nomor_kursi' => 'b4',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('pemesanans', [
            'jadwal_id' => $jadwal->id,
            'nomor_kursi' => 'B4',
            'nama_pemesan' => 'Rizky Hidayat',
            'status_bayar' => 'lunas',
        ]);

        // Percobaan kedua pada kursi B4 dan jadwal yang sama wajib ditolak validasi server
        $this->actingAs($kasir)
            ->post(route('pemesanan.store'), [
                'jadwal_id' => $jadwal->id,
                'nama_pemesan' => 'Penonton Kedua',
                'nomor_kursi' => 'B4',
            ])
            ->assertSessionHasErrors('nomor_kursi');
    }

    public function test_kasir_ditolak_403_pada_laporan_dan_hapus_pemesanan(): void
    {
        $kasir = User::factory()->create(['peran' => 'kasir']);
        $jadwal = $this->buatJadwalContoh();

        $pemesananBatal = Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'user_id' => $kasir->id,
            'kode_booking' => 'CIBO-BTL01',
            'nomor_kursi' => 'C3',
            'nama_pemesan' => 'Siti Rahmawati',
            'total_bayar' => 75000.00,
            'status_bayar' => 'batal',
        ]);

        $this->actingAs($kasir)
            ->get(route('laporan.index'))
            ->assertForbidden();

        $this->actingAs($kasir)
            ->delete(route('pemesanan.destroy', $pemesananBatal))
            ->assertForbidden();
    }

    public function test_admin_dapat_mengakses_laporan_dan_menghapus_pemesanan_batal(): void
    {
        $admin = User::factory()->create(['peran' => 'admin']);
        $jadwal = $this->buatJadwalContoh();

        $lunas = Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'user_id' => $admin->id,
            'kode_booking' => 'CIBO-LNS01',
            'nomor_kursi' => 'A1',
            'nama_pemesan' => 'Andi Pratama',
            'total_bayar' => 75000.00,
            'status_bayar' => 'lunas',
        ]);

        $batal = Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'user_id' => $admin->id,
            'kode_booking' => 'CIBO-BTL02',
            'nomor_kursi' => 'A2',
            'nama_pemesan' => 'Dewi Lestari',
            'total_bayar' => 75000.00,
            'status_bayar' => 'batal',
        ]);

        $this->actingAs($admin)
            ->get(route('laporan.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('laporan/index')
                ->where('ringkasan.total_tiket_lunas', 1)
                ->has('rekapFilm', 1)
                ->has('rekapStudio', 1)
            );

        // Pesanan lunas tidak boleh langsung dihapus sebelum dibatalkan (403)
        $this->actingAs($admin)
            ->delete(route('pemesanan.destroy', $lunas))
            ->assertForbidden();

        // Pesanan berstatus batal boleh dihapus oleh admin
        $this->actingAs($admin)
            ->delete(route('pemesanan.destroy', $batal))
            ->assertRedirect(route('pemesanan.index'));

        $this->assertDatabaseMissing('pemesanans', ['id' => $batal->id]);
    }
}