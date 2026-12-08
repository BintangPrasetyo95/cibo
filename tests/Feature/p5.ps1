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

# 1. Tambah tautan navigasi "Jadwal" di AppLayout.jsx tanpa merusak tema gelap-emas
$layoutPath = Join-Path (Get-Location) "resources\js\layouts\AppLayout.jsx"
if (Test-Path $layoutPath) {
    $layoutContent = [System.IO.File]::ReadAllText($layoutPath)
    if ($layoutContent -notmatch "route\('jadwal\.index'\)") {
        $matches = [regex]::Matches($layoutContent, "<Link\b[^>]*href=\{route\('film\.index'\)\}[^>]*>[\s\S]*?</Link>")
        if ($matches.Count -ge 1) {
            $target = $matches[$matches.Count - 1]
            $jadwalLink = "`r`n                        <Link`r`n                            href={route('jadwal.index')}`r`n                            className=""text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors""`r`n                        >`r`n                            Jadwal`r`n                        </Link>"
            $insertPos = $target.Index + $target.Length
            $layoutContent = $layoutContent.Insert($insertPos, $jadwalLink)
            [System.IO.File]::WriteAllText($layoutPath, $layoutContent, $utf8)
            Write-Host "[UBAH] resources\js\layouts\AppLayout.jsx (tambah menu Jadwal)" -ForegroundColor Green
        } else {
            Write-Host "[INFO] Tidak menemukan Link film.index di AppLayout.jsx, perlu cek manual." -ForegroundColor Yellow
        }
    } else {
        Write-Host "[LEWATI] Menu Jadwal sudah ada di AppLayout.jsx" -ForegroundColor Yellow
    }
}

# 2. Komponen Modular: BarisJadwal.jsx
Write-ProjectFile "resources\js\components\BarisJadwal.jsx" @'
import React from 'react';
import { Link } from '@inertiajs/react';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

function formatTanggal(nilai) {
    if (!nilai) return '-';
    const tanggal = new Date(String(nilai).slice(0, 10) + 'T00:00:00');
    if (Number.isNaN(tanggal.getTime())) return String(nilai).slice(0, 10);
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(tanggal);
}

export default function BarisJadwal({ jadwal, canKelola = false }) {
    const terjual = Number(jadwal.kursi_terjual_count ?? 0);
    const total = Number(jadwal.total_kursi ?? 40);
    const sisa = Math.max(0, total - terjual);
    const penuh = sisa === 0;

    return (
        <article className="bg-[#1C1815] border border-stone-800/80 hover:border-[#E5C185]/40 transition-colors p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider">
                    <span className="px-2.5 py-0.5 bg-[#E5C185]/15 text-[#E5C185] font-semibold">
                        {jadwal.nama_studio}
                    </span>
                    <span className="text-stone-400">{formatTanggal(jadwal.tanggal)}</span>
                    <span className="text-stone-600">•</span>
                    <span className="text-[#F5F2EE] font-semibold">
                        {String(jadwal.jam_mulai || '').slice(0, 5)} WIB
                    </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-2.5">
                    {jadwal.film ? (
                        <Link
                            href={route('film.show', jadwal.film.id)}
                            className="text-lg font-bold text-[#F5F2EE] hover:text-[#E5C185] transition-colors truncate"
                        >
                            {jadwal.film.judul}
                        </Link>
                    ) : (
                        <span className="text-lg font-bold text-[#F5F2EE]">Film tidak tersedia</span>
                    )}

                    {jadwal.film?.usia_rating && (
                        <span className="text-[11px] px-2 py-0.5 border border-stone-700 text-stone-300">
                            {jadwal.film.usia_rating}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400">
                    <span>
                        Harga:{' '}
                        <strong className="text-[#E5C185] font-semibold">
                            {formatRupiah(jadwal.harga_tiket)}
                        </strong>
                    </span>
                    <span>
                        Kursi tersedia:{' '}
                        <strong className={penuh ? 'text-red-400' : 'text-[#F5F2EE]'}>
                            {sisa} / {total}
                        </strong>
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                    href={route('jadwal.show', jadwal.id)}
                    className="inline-flex items-center justify-center bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors"
                >
                    Lihat Detail & Kursi
                </Link>

                {canKelola && (
                    <Link
                        href={route('jadwal.edit', jadwal.id)}
                        className="inline-flex items-center justify-center border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-xs font-medium px-3.5 py-2.5 transition-colors"
                    >
                        Ubah
                    </Link>
                )}
            </div>
        </article>
    );
}
'@

# 3. Halaman Daftar Jadwal: resources/js/pages/jadwal/index.jsx
Write-ProjectFile "resources\js\pages\jadwal\index.jsx" @'
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import BarisJadwal from '@/components/BarisJadwal';
import Kosong from '@/components/Kosong';

export default function Index({ jadwals, films = [], judul, can, filters = {} }) {
    const [studio, setStudio] = useState(filters.studio || '');
    const filmAktif = filters.film_id || '';
    const tanggalAktif = filters.tanggal || '';

    const adaFilterAktif = Boolean(studio || filmAktif || tanggalAktif);

    function terapkanFilter(nextFilmId, nextTanggal, nextStudio) {
        router.get(
            route('jadwal.index'),
            {
                ...(nextFilmId ? { film_id: nextFilmId } : {}),
                ...(nextTanggal ? { tanggal: nextTanggal } : {}),
                ...(nextStudio ? { studio: nextStudio } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    }

    function handleCariStudio(e) {
        e.preventDefault();
        terapkanFilter(filmAktif, tanggalAktif, studio);
    }

    function handleReset() {
        setStudio('');
        terapkanFilter('', '', '');
    }

    return (
        <AppLayout>
            <Head title={judul || 'Jadwal Tayang Bioskop'} />

            <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
                <div className="max-w-2xl">
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        JADWAL STUDIO
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-tight">
                        Jadwal tayang bioskop.
                    </h1>
                </div>

                {can?.tambah && (
                    <Link
                        href={route('jadwal.create')}
                        className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold tracking-wide px-4 py-2.5 transition-colors"
                    >
                        <span>+</span>
                        <span>Tambah Jadwal</span>
                    </Link>
                )}
            </div>

            {/* Filter Jadwal: Film, Tanggal, dan Studio */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-4 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-4">
                        <select
                            aria-label="Filter Film"
                            value={filmAktif}
                            onChange={(e) =>
                                terapkanFilter(e.target.value, tanggalAktif, studio)
                            }
                            className="w-full bg-[#14110F] text-stone-200 text-xs px-3 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        >
                            <option value="">Semua Film</option>
                            {films.map((film) => (
                                <option key={film.id} value={film.id}>
                                    {film.judul}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-3">
                        <input
                            type="date"
                            aria-label="Filter Tanggal Jadwal"
                            value={tanggalAktif}
                            onChange={(e) =>
                                terapkanFilter(filmAktif, e.target.value, studio)
                            }
                            className="w-full bg-[#14110F] text-stone-200 text-xs px-3 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />
                    </div>

                    <form onSubmit={handleCariStudio} className="md:col-span-4 flex gap-2">
                        <input
                            type="search"
                            value={studio}
                            onChange={(e) => {
                                setStudio(e.target.value);
                                if (e.target.value === '') {
                                    terapkanFilter(filmAktif, tanggalAktif, '');
                                }
                            }}
                            placeholder="Cari nama studio (mis. Premiere)..."
                            className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />
                        <button
                            type="submit"
                            className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer shrink-0"
                        >
                            Cari
                        </button>
                    </form>

                    <div className="md:col-span-1 flex justify-end">
                        {adaFilterAktif && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full md:w-auto px-3 py-2.5 text-xs text-[#E5C185] border border-[#E5C185]/40 hover:bg-[#E5C185]/10 transition-colors cursor-pointer"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Daftar Jadwal */}
            <div className="space-y-4">
                {jadwals.data.map((jadwal) => (
                    <BarisJadwal key={jadwal.id} jadwal={jadwal} canKelola={can?.tambah} />
                ))}

                {jadwals.data.length === 0 && (
                    <Kosong
                        pesan={
                            adaFilterAktif
                                ? 'Tidak ada jadwal tayang yang cocok dengan filter.'
                                : 'Belum ada jadwal tayang terdaftar.'
                        }
                        aksi={
                            adaFilterAktif ? (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                                >
                                    Tampilkan Semua Jadwal
                                </button>
                            ) : can?.tambah ? (
                                <Link
                                    href={route('jadwal.create')}
                                    className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                                >
                                    + Tambah Jadwal
                                </Link>
                            ) : null
                        }
                    />
                )}
            </div>

            {/* Paginasi Inertia Link */}
            {jadwals.links && jadwals.links.length > 3 && (
                <div className="mt-12 flex justify-center flex-wrap gap-2">
                    {jadwals.links.map((link, idx) => (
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

# 4. Halaman Rincian Jadwal: resources/js/pages/jadwal/show.jsx
Write-ProjectFile "resources\js\pages\jadwal\show.jsx" @'
import React from 'react';
import { Head, Link } from '@inertiajs/react';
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

function formatTanggal(nilai) {
    if (!nilai) return '-';
    const tanggal = new Date(String(nilai).slice(0, 10) + 'T00:00:00');
    if (Number.isNaN(tanggal.getTime())) return String(nilai).slice(0, 10);
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(tanggal);
}

export default function Show({ jadwal, kursiTerisi = [], judul, can }) {
    const setTerisi = new Set(kursiTerisi);
    const totalKursi = Number(jadwal.total_kursi ?? 40);
    const sisaKursi = Math.max(0, totalKursi - kursiTerisi.length);
    const daftarPemesanan = jadwal.pemesanans || [];

    return (
        <AppLayout>
            <Head title={judul || 'Rincian Jadwal'} />

            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <Link
                    href={route('jadwal.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                >
                    <span>←</span>
                    <span>Kembali ke Daftar Jadwal</span>
                </Link>

                {can?.ubah && (
                    <Link
                        href={route('jadwal.edit', jadwal.id)}
                        className="inline-flex items-center gap-1.5 border border-[#E5C185]/60 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                    >
                        Ubah Jadwal
                    </Link>
                )}
            </div>

            {/* Ringkasan Jadwal & Film */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 mb-8">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                        <span className="inline-block px-2.5 py-1 bg-[#E5C185]/15 text-[#E5C185] text-[11px] font-bold uppercase tracking-widest">
                            {jadwal.nama_studio}
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F2EE] tracking-tight">
                            {jadwal.film?.judul || 'Film Tidak Ditemukan'}
                        </h1>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
                            <span>{formatTanggal(jadwal.tanggal)}</span>
                            <span>•</span>
                            <span className="text-[#F5F2EE] font-semibold">
                                {String(jadwal.jam_mulai || '').slice(0, 5)} WIB
                            </span>
                            {jadwal.film?.genre && (
                                <>
                                    <span>•</span>
                                    <span>{jadwal.film.genre}</span>
                                </>
                            )}
                            {jadwal.film?.durasi_menit && (
                                <>
                                    <span>•</span>
                                    <span>{jadwal.film.durasi_menit} menit</span>
                                </>
                            )}
                        </div>
                        {jadwal.film && (
                            <div className="pt-1">
                                <Link
                                    href={route('film.show', jadwal.film.id)}
                                    className="text-xs text-[#E5C185] hover:underline"
                                >
                                    Lihat rincian film →
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:w-72 shrink-0">
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 mb-1">
                                Harga Tiket
                            </p>
                            <p className="text-lg font-bold text-[#E5C185]">
                                {formatRupiah(jadwal.harga_tiket)}
                            </p>
                        </div>
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 mb-1">
                                Sisa Kursi
                            </p>
                            <p className="text-lg font-bold text-[#F5F2EE]">
                                {sisaKursi}{' '}
                                <span className="text-xs font-normal text-stone-500">
                                    / {totalKursi}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pratinjau Denah Kursi Studio A1-D10 */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 mb-8">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-[#F5F2EE]">
                            Status Kursi Studio (A1–D10)
                        </h2>
                        <p className="text-xs text-stone-400">
                            Menampilkan kursi yang sudah terisi dan kursi yang masih tersedia.
                        </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-stone-400">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 bg-[#14110F] border border-stone-700 inline-block" />
                            Tersedia
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 bg-[#E5C185] inline-block" />
                            Terisi ({kursiTerisi.length})
                        </span>
                    </div>
                </div>

                <div className="w-full max-w-2xl mx-auto">
                    <div className="text-center text-[11px] tracking-[0.35em] uppercase text-stone-500 border-t-2 border-[#E5C185]/40 pt-2 mb-6">
                        LAYAR BIOSKOP
                    </div>

                    <div className="space-y-2.5 overflow-x-auto pb-2">
                        {BARIS_KURSI.map((baris) => (
                            <div key={baris} className="grid grid-cols-10 gap-2 min-w-[420px]">
                                {NOMOR_KURSI.map((nomor) => {
                                    const kode = `${baris}${nomor}`;
                                    const terisi = setTerisi.has(kode);
                                    return (
                                        <div
                                            key={kode}
                                            className={`py-2 text-center text-[11px] font-semibold border ${
                                                terisi
                                                    ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185]'
                                                    : 'bg-[#14110F] text-stone-400 border-stone-800'
                                            }`}
                                        >
                                            {kode}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Riwayat Pemesanan pada Jadwal Ini */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#F5F2EE] mb-4">
                    Pemesanan Tercatat ({daftarPemesanan.length})
                </h2>

                {daftarPemesanan.length === 0 ? (
                    <Kosong pesan="Belum ada pemesanan tiket pada jadwal tayang ini." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                                <tr>
                                    <th className="py-3 pr-4">Kode Booking</th>
                                    <th className="py-3 pr-4">Kursi</th>
                                    <th className="py-3 pr-4">Nama Pemesan</th>
                                    <th className="py-3 pr-4">Total Bayar</th>
                                    <th className="py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60 text-stone-200">
                                {daftarPemesanan.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3 pr-4 font-mono text-[#E5C185]">
                                            {item.kode_booking}
                                        </td>
                                        <td className="py-3 pr-4 font-semibold">
                                            {item.nomor_kursi}
                                        </td>
                                        <td className="py-3 pr-4">{item.nama_pemesan}</td>
                                        <td className="py-3 pr-4">
                                            {formatRupiah(item.total_bayar)}
                                        </td>
                                        <td className="py-3">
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

# 5. Feature Test Inertia Pertemuan 5: tests/Feature/JadwalInertiaTest.php
Write-ProjectFile "tests\Feature\JadwalInertiaTest.php" @'
<?php

namespace Tests\Feature;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class JadwalInertiaTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_index_jadwal_disajikan_lewat_inertia_beserta_filter(): void
    {
        $film = Film::create([
            'judul' => 'Interstellar',
            'genre' => 'Fiksi Ilmiah',
            'durasi_menit' => 169,
            'usia_rating' => '13+',
            'sinopsis' => 'Misi penjelajahan luar angkasa mencari rumah baru manusia.',
            'status_tayang' => 'tayang',
        ]);

        Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio Premiere',
            'tanggal' => '2026-12-26',
            'jam_mulai' => '19:30:00',
            'harga_tiket' => 75000.00,
            'total_kursi' => 40,
        ]);

        Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 1',
            'tanggal' => '2026-12-27',
            'jam_mulai' => '13:00:00',
            'harga_tiket' => 45000.00,
            'total_kursi' => 40,
        ]);

        $this->get(route('jadwal.index', ['studio' => 'premiere']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/index')
                ->has('jadwals.data', 1)
                ->where('jadwals.data.0.nama_studio', 'Studio Premiere')
                ->has('films')
                ->where('filters.studio', 'premiere')
                ->has('can.tambah')
            );
    }

    public function test_halaman_show_jadwal_mengirim_kursi_terisi_dan_relasi_film(): void
    {
        $film = Film::create([
            'judul' => 'Oppenheimer',
            'genre' => 'Biografi',
            'durasi_menit' => 180,
            'usia_rating' => '17+',
            'sinopsis' => 'Kisah fisikawan teoritis J. Robert Oppenheimer.',
            'status_tayang' => 'tayang',
        ]);

        $jadwal = Jadwal::create([
            'film_id' => $film->id,
            'nama_studio' => 'Studio 2',
            'tanggal' => '2026-12-28',
            'jam_mulai' => '20:00:00',
            'harga_tiket' => 55000.00,
            'total_kursi' => 40,
        ]);

        Pemesanan::create([
            'jadwal_id' => $jadwal->id,
            'kode_booking' => 'CIBO-P5-001',
            'nomor_kursi' => 'B5',
            'nama_pemesan' => 'Nadia Putri',
            'total_bayar' => 55000.00,
            'status_bayar' => 'lunas',
        ]);

        $this->get(route('jadwal.show', $jadwal))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('jadwal/show')
                ->where('jadwal.film.judul', 'Oppenheimer')
                ->where('kursiTerisi.0', 'B5')
                ->has('can.ubah')
                ->has('can.hapus')
            );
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