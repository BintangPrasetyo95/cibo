<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFilmRequest;
use App\Http\Requests\UpdateFilmRequest;
use App\Models\Film;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class FilmController extends Controller
{
    /**
     * Menampilkan daftar film dengan pencarian ILIKE PostgreSQL,
     * filter bertingkat (status, rating umur, tanggal tayang), dan props 'can'.
     */
    public function index(Request $request)
    {
        $cari = trim((string) $request->query('cari', ''));
        $status = trim((string) $request->query('status', ''));
        $rating = trim((string) $request->query('rating', ''));
        $tanggal = trim((string) $request->query('tanggal', ''));
        $operator = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        $films = Film::with([
            'jadwals' => fn ($q) => $q->orderBy('tanggal')->orderBy('jam_mulai'),
        ])
            ->withCount('jadwals')
            ->when($cari !== '', function ($q) use ($cari, $operator) {
                $q->where(function ($sub) use ($cari, $operator) {
                    $sub->where('judul', $operator, "%{$cari}%")
                        ->orWhere('genre', $operator, "%{$cari}%");
                });
            })
            ->when($status !== '', fn ($q) => $q->where('status_tayang', $status))
            ->when($rating !== '', fn ($q) => $q->where('usia_rating', $rating))
            ->when($tanggal !== '', function ($q) use ($tanggal) {
                $q->whereHas('jadwals', fn ($j) => $j->whereDate('tanggal', $tanggal));
            })
            ->orderBy('id', 'desc')
            ->paginate(6)
            ->withQueryString();

        return Inertia::render('film/index', [
            'judul' => 'Katalog Film CIBO',
            'films' => $films,
            'filters' => [
                'cari' => $cari,
                'status' => $status,
                'rating' => $rating,
                'tanggal' => $tanggal,
            ],
            'can' => [
                'tambah' => $request->user()?->can('create', Film::class) ?? false,
            ],
        ]);
    }

    /**
     * Menampilkan formulir tambah film.
     */
    public function create()
    {
        Gate::authorize('create', Film::class);

        return Inertia::render('film/create', [
            'judul' => 'Tambah Film Baru',
        ]);
    }

    /**
     * Menyimpan data film baru.
     */
    public function store(StoreFilmRequest $request)
    {
        Gate::authorize('create', Film::class);

        Film::create($request->validated());

        return redirect()
            ->route('film.index')
            ->with('sukses', 'Film baru berhasil ditambahkan.');
    }

    /**
     * Menampilkan rincian film beserta jadwal tayang (eager loading anti N+1).
     */
    public function show(Request $request, Film $film)
    {
        $film->load([
            'jadwals' => fn ($q) => $q->withCount('pemesanans')
                ->orderBy('tanggal')
                ->orderBy('jam_mulai'),
        ]);

        return Inertia::render('film/show', [
            'judul' => $film->judul,
            'film' => $film,
            'can' => [
                'ubah' => $request->user()?->can('update', $film) ?? false,
                'hapus' => $request->user()?->can('delete', $film) ?? false,
            ],
        ]);
    }

    /**
     * Menampilkan formulir ubah film.
     */
    public function edit(Film $film)
    {
        Gate::authorize('update', $film);

        return Inertia::render('film/edit', [
            'judul' => 'Ubah Film: ' . $film->judul,
            'film' => $film,
        ]);
    }

    /**
     * Menyimpan pembaruan data film.
     */
    public function update(UpdateFilmRequest $request, Film $film)
    {
        Gate::authorize('update', $film);

        $film->update($request->validated());

        return redirect()
            ->route('film.index')
            ->with('sukses', 'Perubahan data film berhasil disimpan.');
    }

    /**
     * Menghapus film dari sistem.
     */
    public function destroy(Film $film)
    {
        Gate::authorize('delete', $film);

        $film->delete();

        return redirect()
            ->route('film.index')
            ->with('sukses', 'Film berhasil dihapus dari sistem.');
    }
}