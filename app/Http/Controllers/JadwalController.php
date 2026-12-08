<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreJadwalRequest;
use App\Http\Requests\UpdateJadwalRequest;
use App\Models\Film;
use App\Models\Jadwal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class JadwalController extends Controller
{
    /**
     * Menampilkan daftar jadwal tayang dengan filter film, tanggal, dan studio.
     */
    public function index(Request $request)
    {
        $filmId = trim((string) $request->query('film_id', ''));
        $tanggal = trim((string) $request->query('tanggal', ''));
        $studio = trim((string) $request->query('studio', ''));
        $operator = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        $jadwals = Jadwal::with('film')
            ->withCount([
                'pemesanans as kursi_terjual_count' => fn ($q) => $q->where('status_bayar', '!=', 'batal'),
            ])
            ->when($filmId !== '', fn ($q) => $q->where('film_id', $filmId))
            ->when($tanggal !== '', fn ($q) => $q->whereDate('tanggal', $tanggal))
            ->when($studio !== '', fn ($q) => $q->where('nama_studio', $operator, "%{$studio}%"))
            ->orderBy('tanggal')
            ->orderBy('jam_mulai')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('jadwal/index', [
            'judul' => 'Jadwal Tayang Bioskop',
            'jadwals' => $jadwals,
            'films' => Film::orderBy('judul')->get(['id', 'judul', 'status_tayang']),
            'filters' => [
                'film_id' => $filmId,
                'tanggal' => $tanggal,
                'studio' => $studio,
            ],
            'can' => [
                'tambah' => $request->user()?->can('create', Jadwal::class) ?? false,
            ],
        ]);
    }

    /**
     * Menampilkan formulir tambah jadwal tayang.
     */
    public function create(Request $request)
    {
        Gate::authorize('create', Jadwal::class);

        return Inertia::render('jadwal/create', [
            'judul' => 'Tambah Jadwal Tayang',
            'films' => Film::orderBy('judul')->get(['id', 'judul', 'status_tayang']),
            'defaultFilmId' => $request->query('film_id', ''),
        ]);
    }

    /**
     * Menyimpan jadwal tayang baru (POST-Redirect-GET + Flash).
     */
    public function store(StoreJadwalRequest $request)
    {
        Gate::authorize('create', Jadwal::class);

        Jadwal::create($request->validated());

        return redirect()
            ->route('jadwal.index')
            ->with('sukses', 'Jadwal tayang baru berhasil ditambahkan.');
    }

    /**
     * Menampilkan rincian jadwal tayang beserta daftar kursi terisi.
     */
    public function show(Request $request, Jadwal $jadwal)
    {
        $jadwal->load([
            'film',
            'pemesanans' => fn ($q) => $q->orderBy('nomor_kursi'),
        ]);

        $kursiTerisi = $jadwal->pemesanans
            ->where('status_bayar', '!=', 'batal')
            ->pluck('nomor_kursi')
            ->values();

        return Inertia::render('jadwal/show', [
            'judul' => 'Detail Jadwal: ' . ($jadwal->film?->judul ?? 'Studio'),
            'jadwal' => $jadwal,
            'kursiTerisi' => $kursiTerisi,
            'can' => [
                'ubah' => $request->user()?->can('update', $jadwal) ?? false,
                'hapus' => $request->user()?->can('delete', $jadwal) ?? false,
            ],
        ]);
    }

    /**
     * Menampilkan formulir ubah jadwal tayang.
     */
    public function edit(Jadwal $jadwal)
    {
        Gate::authorize('update', $jadwal);

        return Inertia::render('jadwal/edit', [
            'judul' => 'Ubah Jadwal Tayang',
            'jadwal' => $jadwal,
            'films' => Film::orderBy('judul')->get(['id', 'judul', 'status_tayang']),
        ]);
    }

    /**
     * Menyimpan pembaruan jadwal tayang.
     */
    public function update(UpdateJadwalRequest $request, Jadwal $jadwal)
    {
        Gate::authorize('update', $jadwal);

        $jadwal->update($request->validated());

        return redirect()
            ->route('jadwal.index')
            ->with('sukses', 'Perubahan jadwal tayang berhasil disimpan.');
    }

    /**
     * Menghapus jadwal tayang dari sistem.
     */
    public function destroy(Jadwal $jadwal)
    {
        Gate::authorize('delete', $jadwal);

        $jadwal->delete();

        return redirect()
            ->route('jadwal.index')
            ->with('sukses', 'Jadwal tayang berhasil dihapus.');
    }
}