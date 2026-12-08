$php84   = "D:\laragon\bin\php\php-8.4.28-Win32-vs17-x64"
$nodeDir = Get-ChildItem "D:\laragon\bin\nodejs" -Directory -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
$env:Path = "$php84;D:\laragon\bin\composer;$nodeDir;$env:Path"

Set-Location "D:\laragon\www\cibo-main"
$utf8 = New-Object System.Text.UTF8Encoding $false

function Write-ProjectFile([string]$relPath, [string]$content) {
    $fullPath = Join-Path (Get-Location) $relPath
    $dir = Split-Path $fullPath -Parent
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    [System.IO.File]::WriteAllText($fullPath, $content.TrimStart("`r", "`n"), $utf8)
    Write-Host "[TULIS] $relPath" -ForegroundColor Green
}

# 1. AppServiceProvider.php -> Daftarkan Gate 'melihat-laporan' (Pertemuan 7)
Write-ProjectFile "app\Providers\AppServiceProvider.php" @'
<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('melihat-laporan', fn (User $user): bool => $user->peran === 'admin');
    }
}
'@

# 2. HandleInertiaRequests.php -> Bagikan props bersama 'auth', 'flash', dan 'can'
Write-ProjectFile "app\Http\Middleware\HandleInertiaRequests.php" @'
<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'peran' => $user->peran,
                ] : null,
            ],
            'flash' => [
                'sukses' => fn () => $request->session()->get('sukses'),
                'galat' => fn () => $request->session()->get('galat'),
            ],
            'can' => [
                'melihatLaporan' => fn () => $user?->can('melihat-laporan') ?? false,
                'kelolaPemesanan' => fn () => $user !== null && in_array($user->peran, ['admin', 'kasir'], true),
            ],
        ];
    }
}
'@

# 3. PemesananPolicy.php -> Aturan kewenangan per objek pemesanan
Write-ProjectFile "app\Policies\PemesananPolicy.php" @'
<?php

namespace App\Policies;

use App\Models\Pemesanan;
use App\Models\User;

class PemesananPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function view(User $user, Pemesanan $pemesanan): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function update(User $user, Pemesanan $pemesanan): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function delete(User $user, Pemesanan $pemesanan): bool
    {
        return $user->peran === 'admin' && $pemesanan->status_bayar === 'batal';
    }
}
'@

# 4. StorePemesananRequest.php -> Validasi kursi A1-D10 & cegah double booking
Write-ProjectFile "app\Http\Requests\StorePemesananRequest.php" @'
<?php

namespace App\Http\Requests;

use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePemesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Pemesanan::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('nomor_kursi')) {
            $this->merge([
                'nomor_kursi' => strtoupper(trim((string) $this->input('nomor_kursi'))),
            ]);
        }

        if ($this->has('nama_pemesan')) {
            $this->merge([
                'nama_pemesan' => trim((string) $this->input('nama_pemesan')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'jadwal_id' => ['required', 'integer', 'exists:jadwals,id'],
            'nama_pemesan' => ['required', 'string', 'min:2', 'max:120'],
            'nomor_kursi' => ['required', 'string', 'regex:/^[A-D]([1-9]|10)$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'jadwal_id.required' => 'Jadwal tayang wajib dipilih.',
            'jadwal_id.exists' => 'Jadwal tayang yang dipilih tidak ditemukan.',
            'nama_pemesan.required' => 'Nama pemesan wajib diisi.',
            'nama_pemesan.min' => 'Nama pemesan minimal 2 karakter.',
            'nomor_kursi.required' => 'Silakan pilih satu kursi pada denah studio.',
            'nomor_kursi.regex' => 'Nomor kursi harus berada di antara A1 sampai D10.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $jadwalId = (int) $this->input('jadwal_id');
            $kursi = (string) $this->input('nomor_kursi');

            $sudahTerisi = Pemesanan::where('jadwal_id', $jadwalId)
                ->where('nomor_kursi', $kursi)
                ->where('status_bayar', '!=', 'batal')
                ->exists();

            if ($sudahTerisi) {
                $validator->errors()->add(
                    'nomor_kursi',
                    "Kursi {$kursi} sudah dipesan pada jadwal ini. Silakan pilih kursi lain."
                );
                return;
            }

            $jadwal = Jadwal::find($jadwalId);
            if ($jadwal) {
                $jumlahAktif = Pemesanan::where('jadwal_id', $jadwalId)
                    ->where('status_bayar', '!=', 'batal')
                    ->count();

                if ($jumlahAktif >= (int) $jadwal->total_kursi) {
                    $validator->errors()->add(
                        'jadwal_id',
                        'Kapasitas kursi untuk jadwal tayang ini sudah penuh.'
                    );
                }
            }
        });
    }
}
'@

# 5. PemesananController.php -> CRUD Pemesanan + Transaksi Lock Anti Double Booking
Write-ProjectFile "app\Http\Controllers\PemesananController.php" @'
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
'@

# 6. LaporanController.php -> Rekapitulasi Khusus Admin (Gate 'melihat-laporan')
Write-ProjectFile "app\Http\Controllers\LaporanController.php" @'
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

        return Inertia::render('laporan/index', [
            'judul' => 'Laporan Penjualan & Okupansi',
            'ringkasan' => [
                'total_pendapatan' => $totalPendapatan,
                'total_tiket_lunas' => $totalTiketLunas,
                'total_tiket_batal' => $totalTiketBatal,
                'rata_okupansi' => $rataOkupansi,
            ],
            'rekapFilm' => $rekapFilm,
            'rekapStudio' => $rekapStudio,
        ]);
    }
}
'@

# 7. Perbarui routes/web.php: tambah Pemesanan, Laporan (peran:admin), & batasi /login-sebagai ke local/testing
$routesPath = Join-Path (Get-Location) "routes\web.php"
$routesContent = [System.IO.File]::ReadAllText($routesPath)

if ($routesContent -notmatch "PemesananController") {
    $routesContent = $routesContent -replace "(use App\\Http\\Controllers\\JadwalController;)", "`$1`r`nuse App\Http\Controllers\LaporanController;`r`nuse App\Http\Controllers\PemesananController;"
}

# Bungkus route login-sebagai dengan pengecekan environment local/testing bila belum dibungkus
if ($routesContent -notmatch "app\(\)->environment\(\['local', 'testing'\]\)") {
    $routesContent = [regex]::Replace(
        $routesContent,
        "(Route::get\('/login-sebagai/\{peran\}',[\s\S]*?->name\('login\.sebagai'\);)",
        "if (app()->environment(['local', 'testing'])) {`r`n    `$1`r`n}"
    )
}

if ($routesContent -notmatch "Route::resource\('pemesanan'") {
    $tambahanRute = @"

// Modul Pemesanan (Admin & Kasir) dan Laporan Rekapitulasi (Khusus Admin)
Route::middleware(['auth', 'peran:admin,kasir'])->group(function () {
    Route::resource('pemesanan', PemesananController::class)
        ->only(['index', 'create', 'store', 'show', 'update', 'destroy']);
});

Route::middleware(['auth', 'peran:admin'])->group(function () {
    Route::get('/laporan', [LaporanController::class, 'index'])->name('laporan.index');
});
"@
    $routesContent = $routesContent.TrimEnd() + "`r`n" + $tambahanRute
}

[System.IO.File]::WriteAllText($routesPath, $routesContent, $utf8)
Write-Host "[UBAH] routes\web.php (tambah rute pemesanan, laporan admin, & proteksi login-sebagai)" -ForegroundColor Green

# 8. Tambah menu navigasi Pemesanan & Laporan (berbasis props 'can') di AppLayout.jsx
$layoutPath = Join-Path (Get-Location) "resources\js\layouts\AppLayout.jsx"
if (Test-Path $layoutPath) {
    $layoutContent = [System.IO.File]::ReadAllText($layoutPath)
    if ($layoutContent -notmatch "can\?\.kelolaPemesanan") {
        $layoutContent = $layoutContent -replace "const \{ auth \} = usePage\(\)\.props;", "const { auth, can } = usePage().props;"
        $layoutContent = $layoutContent -replace "const \{ auth, flash \} = usePage\(\)\.props;", "const { auth, flash, can } = usePage().props;"

        $matches = [regex]::Matches($layoutContent, "<Link\b[^>]*href=\{route\('jadwal\.index'\)\}[^>]*>[\s\S]*?</Link>")
        if ($matches.Count -ge 1) {
            $target = $matches[$matches.Count - 1]
            $extraLinks = @"

                        {can?.kelolaPemesanan && (
                            <Link
                                href={route('pemesanan.index')}
                                className="text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors"
                            >
                                Pemesanan
                            </Link>
                        )}
                        {can?.melihatLaporan && (
                            <Link
                                href={route('laporan.index')}
                                className="text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors"
                            >
                                Laporan
                            </Link>
                        )}
"@
            $insertPos = $target.Index + $target.Length
            $layoutContent = $layoutContent.Insert($insertPos, $extraLinks)
            [System.IO.File]::WriteAllText($layoutPath, $layoutContent, $utf8)
            Write-Host "[UBAH] resources\js\layouts\AppLayout.jsx (tambah menu Pemesanan & Laporan berbasis props can)" -ForegroundColor Green
        }
    }
}

# 9. Tambah tombol "Pesan Kursi" di halaman rincian jadwal (jadwal/show.jsx)
$jadwalShowPath = Join-Path (Get-Location) "resources\js\pages\jadwal\show.jsx"
if (Test-Path $jadwalShowPath) {
    $jadwalShow = [System.IO.File]::ReadAllText($jadwalShowPath)
    if ($jadwalShow -notmatch "pemesanan\.create") {
        $jadwalShow = $jadwalShow -replace "(<div className=""flex flex-wrap items-center gap-2"">)", @"
`$1
                    <Link
                        href={route('pemesanan.create', { jadwal_id: jadwal.id })}
                        className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                    >
                        + Pesan Kursi
                    </Link>
"@
        [System.IO.File]::WriteAllText($jadwalShowPath, $jadwalShow, $utf8)
        Write-Host "[UBAH] resources\js\pages\jadwal\show.jsx (tambah tombol + Pesan Kursi)" -ForegroundColor Green
    }
}

# 10. Halaman Pemesanan & Denah Kursi Interaktif A1-D10: resources/js/pages/pemesanan/create.jsx
Write-ProjectFile "resources\js\pages\pemesanan\create.jsx" @'
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const BARIS_KURSI = ['A', 'B', 'C', 'D'];
const NOMOR_KURSI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Create({
    jadwals = [],
    kursiTerisiPerJadwal = {},
    defaultJadwalId = '',
    judul,
}) {
    const initialJadwalId = defaultJadwalId
        ? String(defaultJadwalId)
        : jadwals[0]?.id
          ? String(jadwals[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        jadwal_id: initialJadwalId,
        nama_pemesan: '',
        nomor_kursi: '',
    });

    const jadwalTerpilih = jadwals.find((j) => String(j.id) === String(data.jadwal_id)) || null;
    const daftarTerisi = jadwalTerpilih ? kursiTerisiPerJadwal[jadwalTerpilih.id] || [] : [];
    const setTerisi = new Set(daftarTerisi);

    function handleGantiJadwal(nextId) {
        setData((prev) => ({
            ...prev,
            jadwal_id: nextId,
            nomor_kursi: '',
        }));
    }

    function handlePilihKursi(kode) {
        if (setTerisi.has(kode)) return;
        setData('nomor_kursi', data.nomor_kursi === kode ? '' : kode);
    }

    function handleSubmit(e) {
        e.preventDefault();
        post(route('pemesanan.store'));
    }

    return (
        <AppLayout>
            <Head title={judul || 'Pemesanan Tiket & Pilih Kursi'} />

            <div className="mb-8">
                <Link
                    href={route('pemesanan.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-4"
                >
                    <span>←</span>
                    <span>Kembali ke Daftar Pemesanan</span>
                </Link>

                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                    LOKET TIKET BIOSKOP
                </span>
                <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight">
                    Pemesanan Tiket & Denah Kursi
                </h1>
            </div>

            {jadwals.length === 0 ? (
                <Kosong
                    pesan="Belum ada jadwal tayang tersedia untuk pemesanan tiket."
                    aksi={
                        <Link
                            href={route('jadwal.index')}
                            className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                        >
                            Lihat Daftar Jadwal
                        </Link>
                    }
                />
            ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Kolom Kiri: Denah Kursi Interaktif A1-D10 */}
                    <div className="lg:col-span-7 bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                            <div>
                                <h2 className="text-base font-bold text-[#F5F2EE]">
                                    Pilih Kursi Studio (A1–D10)
                                </h2>
                                <p className="text-xs text-stone-400">
                                    Klik satu kursi yang masih tersedia.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 text-[11px] text-stone-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-[#14110F] border border-stone-700 inline-block" />
                                    Tersedia
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-[#E5C185] inline-block" />
                                    Dipilih
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-stone-800 border border-stone-700 inline-block" />
                                    Terisi ({daftarTerisi.length})
                                </span>
                            </div>
                        </div>

                        <div className="text-center text-[11px] tracking-[0.35em] uppercase text-stone-500 border-t-2 border-[#E5C185]/40 pt-2 mb-6">
                            LAYAR BIOSKOP
                        </div>

                        <div className="space-y-2.5 overflow-x-auto pb-2">
                            {BARIS_KURSI.map((baris) => (
                                <div key={baris} className="grid grid-cols-10 gap-2 min-w-[430px]">
                                    {NOMOR_KURSI.map((nomor) => {
                                        const kode = `${baris}${nomor}`;
                                        const terisi = setTerisi.has(kode);
                                        const dipilih = data.nomor_kursi === kode;

                                        return (
                                            <button
                                                key={kode}
                                                type="button"
                                                disabled={terisi}
                                                onClick={() => handlePilihKursi(kode)}
                                                className={`py-2.5 text-center text-xs font-semibold border transition-colors ${
                                                    terisi
                                                        ? 'bg-stone-900/90 text-stone-600 border-stone-800 cursor-not-allowed line-through'
                                                        : dipilih
                                                          ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185] cursor-pointer'
                                                          : 'bg-[#14110F] text-stone-300 border-stone-800 hover:border-[#E5C185] hover:text-[#E5C185] cursor-pointer'
                                                }`}
                                            >
                                                {kode}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>

                        {errors.nomor_kursi && (
                            <p role="alert" className="mt-4 text-xs text-red-400">
                                {errors.nomor_kursi}
                            </p>
                        )}
                    </div>

                    {/* Kolom Kanan: Detail Jadwal, Nama Pemesan, & Konfirmasi */}
                    <div className="lg:col-span-5 bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 space-y-5 h-fit">
                        <div>
                            <label
                                htmlFor="jadwal_id"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Jadwal Tayang
                            </label>
                            <select
                                id="jadwal_id"
                                value={data.jadwal_id}
                                onChange={(e) => handleGantiJadwal(e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            >
                                {jadwals.map((j) => (
                                    <option key={j.id} value={j.id}>
                                        {j.film?.judul} — {j.nama_studio} (
                                        {String(j.tanggal || '').slice(0, 10)}{' '}
                                        {String(j.jam_mulai || '').slice(0, 5)})
                                    </option>
                                ))}
                            </select>
                            {errors.jadwal_id && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.jadwal_id}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="nama_pemesan"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Nama Pemesan
                            </label>
                            <input
                                id="nama_pemesan"
                                type="text"
                                value={data.nama_pemesan}
                                onChange={(e) => setData('nama_pemesan', e.target.value)}
                                placeholder="Masukkan nama penonton..."
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-600 text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.nama_pemesan && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.nama_pemesan}</p>
                            )}
                        </div>

                        <div className="bg-[#14110F] border border-stone-800 p-4 space-y-2 text-xs">
                            <div className="flex justify-between text-stone-400">
                                <span>Studio</span>
                                <span className="text-[#F5F2EE] font-medium">
                                    {jadwalTerpilih?.nama_studio || '-'}
                                </span>
                            </div>
                            <div className="flex justify-between text-stone-400">
                                <span>Kursi Dipilih</span>
                                <span className="text-[#E5C185] font-bold">
                                    {data.nomor_kursi || 'Belum dipilih'}
                                </span>
                            </div>
                            <div className="flex justify-between text-stone-400 pt-2 border-t border-stone-800">
                                <span>Total Bayar</span>
                                <span className="text-base font-bold text-[#F5F2EE]">
                                    {formatRupiah(jadwalTerpilih?.harga_tiket)}
                                </span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-bold uppercase tracking-wider py-3 transition-colors cursor-pointer"
                        >
                            {processing ? 'Memproses tiket...' : 'Konfirmasi & Cetak Tiket'}
                        </button>
                    </div>
                </form>
            )}
        </AppLayout>
    );
}
'@

# 11. Halaman Daftar Pemesanan: resources/js/pages/pemesanan/index.jsx
Write-ProjectFile "resources\js\pages\pemesanan\index.jsx" @'
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Index({ pemesanans, judul, filters = {} }) {
    const [cari, setCari] = useState(filters.cari || '');
    const statusAktif = filters.status || '';
    const adaFilter = Boolean(cari || statusAktif);

    function terapkanFilter(nextCari, nextStatus) {
        router.get(
            route('pemesanan.index'),
            {
                ...(nextCari ? { cari: nextCari } : {}),
                ...(nextStatus ? { status: nextStatus } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    }

    function handleCari(e) {
        e.preventDefault();
        terapkanFilter(cari, statusAktif);
    }

    function handleReset() {
        setCari('');
        terapkanFilter('', '');
    }

    function handleBatalkan(item) {
        router.put(route('pemesanan.update', item.id), {}, { preserveScroll: true });
    }

    function handleHapus(item) {
        router.delete(route('pemesanan.destroy', item.id), { preserveScroll: true });
    }

    return (
        <AppLayout>
            <Head title={judul || 'Daftar Pemesanan Tiket'} />

            <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        TRANSAKSI LOKET
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight">
                        Pemesanan tiket.
                    </h1>
                </div>

                <Link
                    href={route('pemesanan.create')}
                    className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors"
                >
                    <span>+</span>
                    <span>Pesan Tiket Baru</span>
                </Link>
            </div>

            {/* Filter Pencarian & Status */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-4 mb-8 flex flex-wrap items-center justify-between gap-3">
                <form onSubmit={handleCari} className="flex-1 min-w-[240px] flex gap-2">
                    <input
                        type="search"
                        value={cari}
                        onChange={(e) => {
                            setCari(e.target.value);
                            if (e.target.value === '') terapkanFilter('', statusAktif);
                        }}
                        placeholder="Cari kode booking, nama pemesan, atau kursi..."
                        className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                    />
                    <button
                        type="submit"
                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                    >
                        Cari
                    </button>
                </form>

                <div className="flex items-center gap-2">
                    {[
                        { label: 'Semua', value: '' },
                        { label: 'Lunas', value: 'lunas' },
                        { label: 'Batal', value: 'batal' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => terapkanFilter(cari, tab.value)}
                            className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                statusAktif === tab.value
                                    ? 'bg-[#E5C185] text-[#14110F] font-semibold'
                                    : 'bg-[#14110F] text-stone-400 hover:text-[#F5F2EE]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}

                    {adaFilter && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="px-3 py-2 text-xs text-[#E5C185] border border-[#E5C185]/40 hover:bg-[#E5C185]/10 cursor-pointer"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {pemesanans.data.length === 0 ? (
                <Kosong
                    pesan={
                        adaFilter
                            ? 'Tidak ada pemesanan yang cocok dengan pencarian.'
                            : 'Belum ada transaksi pemesanan tiket.'
                    }
                    aksi={
                        <Link
                            href={route('pemesanan.create')}
                            className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                        >
                            + Buat Pemesanan Pertama
                        </Link>
                    }
                />
            ) : (
                <div className="bg-[#1C1815] border border-stone-800/80 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Kode Booking</th>
                                <th className="p-4">Film & Studio</th>
                                <th className="p-4">Kursi</th>
                                <th className="p-4">Pemesan</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800/60 text-stone-200">
                            {pemesanans.data.map((item) => (
                                <tr key={item.id} className="hover:bg-stone-900/40">
                                    <td className="p-4 font-mono text-[#E5C185] font-semibold">
                                        {item.kode_booking}
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold text-[#F5F2EE]">
                                            {item.jadwal?.film?.judul || '-'}
                                        </div>
                                        <div className="text-[11px] text-stone-400">
                                            {item.jadwal?.nama_studio} •{' '}
                                            {String(item.jadwal?.tanggal || '').slice(0, 10)}{' '}
                                            {String(item.jadwal?.jam_mulai || '').slice(0, 5)}
                                        </div>
                                    </td>
                                    <td className="p-4 font-bold text-[#F5F2EE]">
                                        {item.nomor_kursi}
                                    </td>
                                    <td className="p-4">{item.nama_pemesan}</td>
                                    <td className="p-4">{formatRupiah(item.total_bayar)}</td>
                                    <td className="p-4">
                                        <span
                                            className={`px-2 py-0.5 text-[11px] uppercase font-semibold ${
                                                item.status_bayar === 'batal'
                                                    ? 'bg-red-500/15 text-red-400'
                                                    : 'bg-emerald-500/15 text-emerald-400'
                                            }`}
                                        >
                                            {item.status_bayar}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                                        <Link
                                            href={route('pemesanan.show', item.id)}
                                            className="inline-block border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] px-2.5 py-1 transition-colors"
                                        >
                                            Tiket
                                        </Link>

                                        {item.can_batal && (
                                            <button
                                                type="button"
                                                onClick={() => handleBatalkan(item)}
                                                className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 px-2.5 py-1 transition-colors cursor-pointer"
                                            >
                                                Batalkan
                                            </button>
                                        )}

                                        {item.can_hapus && (
                                            <button
                                                type="button"
                                                onClick={() => handleHapus(item)}
                                                className="border border-red-500/40 hover:bg-red-500/15 text-red-400 px-2.5 py-1 transition-colors cursor-pointer"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {pemesanans.links && pemesanans.links.length > 3 && (
                <div className="mt-10 flex justify-center flex-wrap gap-2">
                    {pemesanans.links.map((link, idx) => (
                        <Link
                            key={idx}
                            href={link.url || '#'}
                            className={`px-3.5 py-2 text-xs font-medium transition-colors ${
                                link.active
                                    ? 'bg-[#E5C185] text-[#14110F] font-semibold'
                                    : 'bg-[#1C1815] text-stone-400 hover:text-[#F5F2EE]'
                            } ${!link.url ? 'opacity-35 cursor-not-allowed pointer-events-none' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
'@

# 12. Halaman Bukti Tiket Pemesanan: resources/js/pages/pemesanan/show.jsx
Write-ProjectFile "resources\js\pages\pemesanan\show.jsx" @'
import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Show({ pemesanan, judul, can }) {
    return (
        <AppLayout>
            <Head title={judul || 'Bukti Pemesanan Tiket'} />

            <div className="max-w-xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <Link
                        href={route('pemesanan.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                    >
                        <span>←</span>
                        <span>Daftar Pemesanan</span>
                    </Link>

                    <Link
                        href={route('pemesanan.create')}
                        className="text-xs text-[#E5C185] hover:underline"
                    >
                        + Pesan Tiket Lagi
                    </Link>
                </div>

                <div className="bg-[#1C1815] border border-[#E5C185]/35 p-6 sm:p-8 space-y-6">
                    <div className="flex justify-between items-start border-b border-stone-800 pb-5">
                        <div>
                            <span className="text-[11px] uppercase tracking-[0.25em] text-[#E5C185] block mb-1">
                                E-TICKET CIBO
                            </span>
                            <h1 className="text-2xl font-bold text-[#F5F2EE] font-mono">
                                {pemesanan.kode_booking}
                            </h1>
                        </div>
                        <span
                            className={`px-2.5 py-1 text-[11px] uppercase font-bold ${
                                pemesanan.status_bayar === 'batal'
                                    ? 'bg-red-500/15 text-red-400'
                                    : 'bg-emerald-500/15 text-emerald-400'
                            }`}
                        >
                            {pemesanan.status_bayar}
                        </span>
                    </div>

                    <div className="space-y-3 text-xs">
                        <div>
                            <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                Judul Film
                            </p>
                            <p className="text-lg font-bold text-[#F5F2EE]">
                                {pemesanan.jadwal?.film?.judul || '-'}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Studio & Kursi
                                </p>
                                <p className="text-sm font-bold text-[#E5C185]">
                                    {pemesanan.jadwal?.nama_studio} • Kursi {pemesanan.nomor_kursi}
                                </p>
                            </div>
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Waktu Tayang
                                </p>
                                <p className="text-sm font-semibold text-[#F5F2EE]">
                                    {String(pemesanan.jadwal?.tanggal || '').slice(0, 10)} •{' '}
                                    {String(pemesanan.jadwal?.jam_mulai || '').slice(0, 5)} WIB
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-800/80">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Nama Pemesan
                                </p>
                                <p className="text-sm text-[#F5F2EE]">{pemesanan.nama_pemesan}</p>
                            </div>
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Total Pembayaran
                                </p>
                                <p className="text-sm font-bold text-[#F5F2EE]">
                                    {formatRupiah(pemesanan.total_bayar)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {(can?.batal || can?.hapus) && (
                        <div className="pt-4 border-t border-stone-800 flex justify-end gap-3">
                            {can?.batal && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.put(route('pemesanan.update', pemesanan.id))
                                    }
                                    className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                >
                                    Batalkan Pesanan
                                </button>
                            )}
                            {can?.hapus && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(route('pemesanan.destroy', pemesanan.id))
                                    }
                                    className="border border-red-500/40 hover:bg-red-500/15 text-red-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                >
                                    Hapus Riwayat Batal
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
'@

# 13. Halaman Laporan Admin: resources/js/pages/laporan/index.jsx
Write-ProjectFile "resources\js\pages\laporan\index.jsx" @'
import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Index({ ringkasan, rekapFilm = [], rekapStudio = [], judul }) {
    return (
        <AppLayout>
            <Head title={judul || 'Laporan Penjualan & Okupansi'} />

            <div className="mb-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                    REKAPITULASI ADMIN
                </span>
                <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight">
                    Laporan penjualan & okupansi.
                </h1>
            </div>

            {/* Kartu Ringkasan KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <p className="text-[11px] uppercase tracking-wider text-stone-400 mb-1.5">
                        Total Pendapatan Lunas
                    </p>
                    <p className="text-2xl font-bold text-[#E5C185]">
                        {formatRupiah(ringkasan?.total_pendapatan)}
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <p className="text-[11px] uppercase tracking-wider text-stone-400 mb-1.5">
                        Tiket Terjual (Lunas)
                    </p>
                    <p className="text-2xl font-bold text-[#F5F2EE]">
                        {ringkasan?.total_tiket_lunas ?? 0}{' '}
                        <span className="text-xs font-normal text-stone-400">tiket</span>
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <p className="text-[11px] uppercase tracking-wider text-stone-400 mb-1.5">
                        Rata-rata Okupansi
                    </p>
                    <p className="text-2xl font-bold text-[#F5F2EE]">
                        {ringkasan?.rata_okupansi ?? 0}%
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <p className="text-[11px] uppercase tracking-wider text-stone-400 mb-1.5">
                        Transaksi Dibatalkan
                    </p>
                    <p className="text-2xl font-bold text-red-400">
                        {ringkasan?.total_tiket_batal ?? 0}{' '}
                        <span className="text-xs font-normal text-stone-400">tiket</span>
                    </p>
                </div>
            </div>

            {/* Tabel Rekap per Film */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 mb-8">
                <h2 className="text-lg font-bold text-[#F5F2EE] mb-4">
                    Pendapatan & Tiket per Film
                </h2>

                {rekapFilm.length === 0 ? (
                    <Kosong pesan="Belum ada data film untuk direkapitulasi." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                                <tr>
                                    <th className="py-3 pr-4">Judul Film</th>
                                    <th className="py-3 pr-4">Genre</th>
                                    <th className="py-3 pr-4">Jumlah Jadwal</th>
                                    <th className="py-3 pr-4">Tiket Terjual</th>
                                    <th className="py-3 text-right">Pendapatan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60 text-stone-200">
                                {rekapFilm.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3 pr-4 font-semibold text-[#F5F2EE]">
                                            {item.judul}
                                        </td>
                                        <td className="py-3 pr-4 text-stone-400">{item.genre}</td>
                                        <td className="py-3 pr-4">{item.jumlah_jadwal}</td>
                                        <td className="py-3 pr-4 font-semibold">
                                            {item.tiket_terjual}
                                        </td>
                                        <td className="py-3 text-right font-semibold text-[#E5C185]">
                                            {formatRupiah(item.pendapatan)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Tabel Okupansi per Studio / Jadwal */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#F5F2EE] mb-4">
                    Okupansi Kursi per Studio & Jadwal
                </h2>

                {rekapStudio.length === 0 ? (
                    <Kosong pesan="Belum ada jadwal studio untuk dihitung okupansinya." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                                <tr>
                                    <th className="py-3 pr-4">Studio</th>
                                    <th className="py-3 pr-4">Film</th>
                                    <th className="py-3 pr-4">Tanggal & Jam</th>
                                    <th className="py-3 pr-4">Terisi</th>
                                    <th className="py-3 pr-4">Okupansi</th>
                                    <th className="py-3 text-right">Pendapatan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60 text-stone-200">
                                {rekapStudio.map((row) => (
                                    <tr key={row.id}>
                                        <td className="py-3 pr-4 font-semibold text-[#E5C185]">
                                            {row.nama_studio}
                                        </td>
                                        <td className="py-3 pr-4 text-[#F5F2EE]">
                                            {row.film_judul}
                                        </td>
                                        <td className="py-3 pr-4 text-stone-400">
                                            {row.tanggal} • {row.jam_mulai} WIB
                                        </td>
                                        <td className="py-3 pr-4">
                                            {row.terjual} / {row.total_kursi}
                                        </td>
                                        <td className="py-3 pr-4 font-semibold">
                                            {row.okupansi_persen}%
                                        </td>
                                        <td className="py-3 text-right font-semibold text-[#F5F2EE]">
                                            {formatRupiah(row.pendapatan)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
'@

# 14. Feature Test Pemesanan (Anti Double Booking) & Laporan Gate/Policy (Pertemuan 7)
Write-ProjectFile "tests\Feature\PemesananDanLaporanTest.php" @'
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
'@

Write-Host "`n=== VERIFIKASI 0 URL HARFIAH DI JSX ===" -ForegroundColor Cyan
$sisa = Get-ChildItem -Path "resources\js" -Recurse -Include *.js,*.jsx |
    Select-String -Pattern '[''"\x60]/(film|login|register|logout|jadwal|pemesanan|laporan)'
if ($sisa) {
    Write-Host "[PERINGATAN] Masih ada URL harfiah:" -ForegroundColor Red
    $sisa | ForEach-Object { Write-Host ("{0}:{1}: {2}" -f $_.Path, $_.LineNumber, $_.Line.Trim()) }
} else {
    Write-Host "[BERSIH] 0 URL harfiah tersisa di seluruh berkas React!" -ForegroundColor Green
}

Write-Host "`n=== BUILD VITE & JALANKAN PENGUJIAN ===" -ForegroundColor Cyan
npm run build
php artisan test

Write-Host "`n=== ISI ULANG DATA SEEDER ===" -ForegroundColor Cyan
php artisan migrate:fresh --seed

Write-Host "`n=== RINGKASAN DIFF (++ / --) ===" -ForegroundColor Yellow
git status -s
git diff --stat