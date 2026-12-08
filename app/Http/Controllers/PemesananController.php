<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePemesananRequest;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PemesananController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('viewAny', Pemesanan::class);

        $cari = trim((string) $request->query('cari', ''));
        $status = trim((string) $request->query('status', ''));
        $operator = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        $pemesanans = Pemesanan::with(['jadwal.film', 'user'])
            ->when($cari !== '', function ($q) use ($cari, $operator) {
                $q->where(function ($sub) use ($cari, $operator) {
                    $sub->where('kode_booking', $operator, "%{$cari}%")
                        ->orWhere('nama_pemesan', $operator, "%{$cari}%")
                        ->orWhere('nomor_kursi', $operator, "%{$cari}%");
                });
            })
            ->when($status !== '', fn ($q) => $q->where('status_bayar', $status))
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(function (Pemesanan $item) use ($request) {
                $item->setAttribute('can_hapus', $request->user()?->can('delete', $item) ?? false);
                $item->setAttribute('can_batal', $item->status_bayar !== 'batal' && ($request->user()?->can('update', $item) ?? false));
                return $item;
            });

        return Inertia::render('pemesanan/index', [
            'judul' => 'Daftar Pemesanan Tiket',
            'pemesanans' => $pemesanans,
            'filters' => [
                'cari' => $cari,
                'status' => $status,
            ],
        ]);
    }

    public function create(Request $request)
    {
        Gate::authorize('create', Pemesanan::class);

        $jadwals = Jadwal::with('film')
            ->withCount([
                'pemesanans as kursi_terjual_count' => fn ($q) => $q->where('status_bayar', '!=', 'batal'),
            ])
            ->orderBy('tanggal')
            ->orderBy('jam_mulai')
            ->get();

        $kursiTerisiPerJadwal = Pemesanan::where('status_bayar', '!=', 'batal')
            ->get(['jadwal_id', 'nomor_kursi'])
            ->groupBy('jadwal_id')
            ->map(fn ($items) => $items->pluck('nomor_kursi')->values()->all());

        return Inertia::render('pemesanan/create', [
            'judul' => 'Pemesanan Tiket & Pilih Kursi',
            'jadwals' => $jadwals,
            'kursiTerisiPerJadwal' => $kursiTerisiPerJadwal,
            'defaultJadwalId' => $request->query('jadwal_id', ''),
        ]);
    }

    public function store(StorePemesananRequest $request)
    {
        Gate::authorize('create', Pemesanan::class);

        $validated = $request->validated();

        $pemesanan = DB::transaction(function () use ($validated, $request) {
            $jadwal = Jadwal::whereKey($validated['jadwal_id'])->lockForUpdate()->firstOrFail();

            $bentrok = Pemesanan::where('jadwal_id', $jadwal->id)
                ->where('nomor_kursi', $validated['nomor_kursi'])
                ->where('status_bayar', '!=', 'batal')
                ->exists();

            if ($bentrok) {
                throw ValidationException::withMessages([
                    'nomor_kursi' => "Kursi {$validated['nomor_kursi']} baru saja dipesan orang lain. Pilih kursi lain.",
                ]);
            }

            return Pemesanan::create([
                'jadwal_id' => $jadwal->id,
                'user_id' => $request->user()?->id,
                'kode_booking' => 'CIBO-' . strtoupper(Str::random(6)),
                'nomor_kursi' => $validated['nomor_kursi'],
                'nama_pemesan' => $validated['nama_pemesan'],
                'total_bayar' => $jadwal->harga_tiket,
                'status_bayar' => 'lunas',
            ]);
        });

        return redirect()
            ->route('pemesanan.show', $pemesanan)
            ->with('sukses', "Pemesanan kursi {$pemesanan->nomor_kursi} berhasil disimpan ({$pemesanan->kode_booking}).");
    }

    public function show(Request $request, Pemesanan $pemesanan)
    {
        Gate::authorize('view', $pemesanan);

        $pemesanan->load(['jadwal.film', 'user']);

        return Inertia::render('pemesanan/show', [
            'judul' => 'Tiket ' . $pemesanan->kode_booking,
            'pemesanan' => $pemesanan,
            'can' => [
                'batal' => $pemesanan->status_bayar !== 'batal' && ($request->user()?->can('update', $pemesanan) ?? false),
                'hapus' => $request->user()?->can('delete', $pemesanan) ?? false,
            ],
        ]);
    }

    public function update(Request $request, Pemesanan $pemesanan)
    {
        Gate::authorize('update', $pemesanan);

        $pemesanan->update([
            'status_bayar' => 'batal',
        ]);

        return redirect()
            ->back()
            ->with('sukses', "Pemesanan {$pemesanan->kode_booking} (kursi {$pemesanan->nomor_kursi}) dibatalkan.");
    }

    public function destroy(Pemesanan $pemesanan)
    {
        Gate::authorize('delete', $pemesanan);

        $kode = $pemesanan->kode_booking;
        $pemesanan->delete();

        return redirect()
            ->route('pemesanan.index')
            ->with('sukses', "Riwayat pemesanan batal {$kode} berhasil dihapus.");
    }
}