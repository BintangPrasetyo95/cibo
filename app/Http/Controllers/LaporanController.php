<?php

namespace App\Http\Controllers;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class LaporanController extends Controller
{
    public function index()
    {
        Gate::authorize('melihat-laporan');

        $totalPendapatan = (float) Pemesanan::where('status_bayar', 'lunas')->sum('total_bayar');
        $totalTiketLunas = Pemesanan::where('status_bayar', 'lunas')->count();
        $totalTiketBatal = Pemesanan::where('status_bayar', 'batal')->count();
        $totalFilm = Film::count();
        $totalJadwal = Jadwal::count();

        $rekapFilm = Film::with([
            'jadwals.pemesanans' => fn ($q) => $q->where('status_bayar', 'lunas'),
        ])
            ->orderBy('judul')
            ->get()
            ->map(function (Film $film) {
                $tiketTerjual = 0;
                $pendapatan = 0.0;

                foreach ($film->jadwals as $jadwal) {
                    $tiketTerjual += $jadwal->pemesanans->count();
                    $pendapatan += (float) $jadwal->pemesanans->sum('total_bayar');
                }

                return [
                    'id' => $film->id,
                    'judul' => $film->judul,
                    'genre' => $film->genre,
                    'usia_rating' => $film->usia_rating,
                    'status_tayang' => $film->status_tayang,
                    'jumlah_jadwal' => $film->jadwals->count(),
                    'tiket_terjual' => $tiketTerjual,
                    'pendapatan' => $pendapatan,
                ];
            })
            ->sortByDesc('pendapatan')
            ->values();

        $rekapStudio = Jadwal::with('film')
            ->withCount([
                'pemesanans as terjual_count' => fn ($q) => $q->where('status_bayar', 'lunas'),
            ])
            ->withSum([
                'pemesanans as pendapatan_jadwal' => fn ($q) => $q->where('status_bayar', 'lunas'),
            ], 'total_bayar')
            ->orderBy('tanggal')
            ->orderBy('jam_mulai')
            ->get()
            ->map(function (Jadwal $jadwal) {
                $kapasitas = max(1, (int) $jadwal->total_kursi);
                $terjual = (int) $jadwal->terjual_count;

                return [
                    'id' => $jadwal->id,
                    'film_judul' => $jadwal->film?->judul ?? '-',
                    'nama_studio' => $jadwal->nama_studio,
                    'tanggal' => $jadwal->tanggal?->format('Y-m-d'),
                    'jam_mulai' => substr((string) $jadwal->jam_mulai, 0, 5),
                    'terjual' => $terjual,
                    'total_kursi' => $kapasitas,
                    'okupansi_persen' => round(($terjual / $kapasitas) * 100, 1),
                    'pendapatan' => (float) ($jadwal->pendapatan_jadwal ?? 0),
                ];
            });

        $rataOkupansi = $rekapStudio->isEmpty()
            ? 0
            : round($rekapStudio->avg('okupansi_persen'), 1);

        $transaksiTerbaru = Pemesanan::with(['jadwal.film', 'user'])
            ->orderByDesc('id')
            ->take(8)
            ->get()
            ->map(fn (Pemesanan $item) => [
                'id' => $item->id,
                'kode_booking' => $item->kode_booking,
                'nama_pemesan' => $item->nama_pemesan,
                'nomor_kursi' => $item->nomor_kursi,
                'total_bayar' => (float) $item->total_bayar,
                'status_bayar' => $item->status_bayar,
                'film_judul' => $item->jadwal?->film?->judul ?? '-',
                'nama_studio' => $item->jadwal?->nama_studio ?? '-',
                'petugas' => $item->user?->name ?? 'Sistem',
            ]);

        return Inertia::render('laporan/index', [
            'judul' => 'Dashboard & Laporan Admin',
            'ringkasan' => [
                'total_pendapatan' => $totalPendapatan,
                'total_tiket_lunas' => $totalTiketLunas,
                'total_tiket_batal' => $totalTiketBatal,
                'rata_okupansi' => $rataOkupansi,
                'total_film' => $totalFilm,
                'total_jadwal' => $totalJadwal,
            ],
            'rekapFilm' => $rekapFilm,
            'rekapStudio' => $rekapStudio,
            'transaksiTerbaru' => $transaksiTerbaru,
        ]);
    }
}