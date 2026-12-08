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

# 1. Formulir Tambah Jadwal: resources/js/pages/jadwal/create.jsx (useForm + 4 Keadaan Umpan Balik)
Write-ProjectFile "resources\js\pages\jadwal\create.jsx" @'
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const PILIHAN_STUDIO = ['Studio 1', 'Studio 2', 'Studio Premiere'];

export default function Create({ films = [], defaultFilmId = '', judul }) {
    const initialFilmId = defaultFilmId
        ? String(defaultFilmId)
        : films[0]?.id
          ? String(films[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        film_id: initialFilmId,
        nama_studio: 'Studio 1',
        tanggal: '',
        jam_mulai: '19:30',
        harga_tiket: '50000',
        total_kursi: '40',
    });

    const adaGalat = Object.keys(errors).length > 0;

    function handleSubmit(e) {
        e.preventDefault();
        post(route('jadwal.store'));
    }

    return (
        <AppLayout>
            <Head title={judul || 'Tambah Jadwal Tayang'} />

            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <Link
                        href={route('jadwal.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-4"
                    >
                        <span>←</span>
                        <span>Kembali ke Jadwal Tayang</span>
                    </Link>

                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        MANAJEMEN JADWAL
                    </span>
                    <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight">
                        Tambah Jadwal Tayang
                    </h1>
                </div>

                {films.length === 0 ? (
                    <Kosong
                        pesan="Belum ada film di katalog. Tambahkan film terlebih dahulu sebelum membuat jadwal."
                        aksi={
                            <Link
                                href={route('film.create')}
                                className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                            >
                                + Tambah Film Baru
                            </Link>
                        }
                    />
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 space-y-6"
                    >
                        {adaGalat && (
                            <div
                                role="alert"
                                className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                            >
                                Periksa kembali isian formulir di bawah ini sebelum menyimpan.
                            </div>
                        )}

                        {/* Pilihan Film */}
                        <div>
                            <label
                                htmlFor="film_id"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Film yang Ditayangkan
                            </label>
                            <select
                                id="film_id"
                                value={data.film_id}
                                onChange={(e) => setData('film_id', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            >
                                <option value="">-- Pilih Film --</option>
                                {films.map((film) => (
                                    <option key={film.id} value={film.id}>
                                        {film.judul} ({film.status_tayang})
                                    </option>
                                ))}
                            </select>
                            {errors.film_id && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.film_id}</p>
                            )}
                        </div>

                        {/* Nama Studio */}
                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                                <label
                                    htmlFor="nama_studio"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
                                >
                                    Nama Studio
                                </label>
                                <div className="flex items-center gap-1.5">
                                    {PILIHAN_STUDIO.map((studio) => (
                                        <button
                                            key={studio}
                                            type="button"
                                            onClick={() => setData('nama_studio', studio)}
                                            className={`px-2 py-0.5 text-[11px] border transition-colors cursor-pointer ${
                                                data.nama_studio === studio
                                                    ? 'border-[#E5C185] text-[#E5C185] bg-[#E5C185]/10'
                                                    : 'border-stone-800 text-stone-400 hover:text-stone-200'
                                            }`}
                                        >
                                            {studio}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <input
                                id="nama_studio"
                                type="text"
                                value={data.nama_studio}
                                onChange={(e) => setData('nama_studio', e.target.value)}
                                placeholder="Contoh: Studio 1 atau Studio Premiere"
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-600 text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.nama_studio && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.nama_studio}</p>
                            )}
                        </div>

                        {/* Tanggal & Jam Mulai */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label
                                    htmlFor="tanggal"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Tanggal Tayang
                                </label>
                                <input
                                    id="tanggal"
                                    type="date"
                                    value={data.tanggal}
                                    onChange={(e) => setData('tanggal', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.tanggal && (
                                    <p className="mt-1.5 text-xs text-red-400">{errors.tanggal}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="jam_mulai"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Jam Mulai (WIB)
                                </label>
                                <input
                                    id="jam_mulai"
                                    type="time"
                                    value={data.jam_mulai}
                                    onChange={(e) => setData('jam_mulai', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.jam_mulai && (
                                    <p className="mt-1.5 text-xs text-red-400">{errors.jam_mulai}</p>
                                )}
                            </div>
                        </div>

                        {/* Harga Tiket & Kapasitas Kursi */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label
                                    htmlFor="harga_tiket"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Harga Tiket (Rp)
                                </label>
                                <input
                                    id="harga_tiket"
                                    type="number"
                                    min="10000"
                                    step="1000"
                                    value={data.harga_tiket}
                                    onChange={(e) => setData('harga_tiket', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.harga_tiket && (
                                    <p className="mt-1.5 text-xs text-red-400">
                                        {errors.harga_tiket}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="total_kursi"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Kapasitas Kursi
                                </label>
                                <input
                                    id="total_kursi"
                                    type="number"
                                    min="10"
                                    max="200"
                                    value={data.total_kursi}
                                    onChange={(e) => setData('total_kursi', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.total_kursi && (
                                    <p className="mt-1.5 text-xs text-red-400">
                                        {errors.total_kursi}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-stone-800">
                            <Link
                                href={route('jadwal.index')}
                                className="px-4 py-2.5 text-xs text-stone-400 hover:text-[#F5F2EE] transition-colors"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                            >
                                {processing ? 'Menyimpan jadwal...' : 'Simpan Jadwal'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
'@

# 2. Formulir Ubah Jadwal: resources/js/pages/jadwal/edit.jsx (useForm terisi data lama)
Write-ProjectFile "resources\js\pages\jadwal\edit.jsx" @'
import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

const PILIHAN_STUDIO = ['Studio 1', 'Studio 2', 'Studio Premiere'];

export default function Edit({ jadwal, films = [], judul }) {
    const { data, setData, put, processing, errors } = useForm({
        film_id: String(jadwal.film_id ?? ''),
        nama_studio: jadwal.nama_studio ?? '',
        tanggal: String(jadwal.tanggal ?? '').slice(0, 10),
        jam_mulai: String(jadwal.jam_mulai ?? '').slice(0, 5),
        harga_tiket: jadwal.harga_tiket ? String(Number(jadwal.harga_tiket)) : '',
        total_kursi: String(jadwal.total_kursi ?? 40),
    });

    const adaGalat = Object.keys(errors).length > 0;

    function handleSubmit(e) {
        e.preventDefault();
        put(route('jadwal.update', jadwal.id));
    }

    return (
        <AppLayout>
            <Head title={judul || 'Ubah Jadwal Tayang'} />

            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <Link
                        href={route('jadwal.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-4"
                    >
                        <span>←</span>
                        <span>Kembali ke Jadwal Tayang</span>
                    </Link>

                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        PERBARUI JADWAL
                    </span>
                    <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight">
                        Ubah Jadwal Tayang
                    </h1>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 space-y-6"
                >
                    {adaGalat && (
                        <div
                            role="alert"
                            className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                        >
                            Periksa kembali isian formulir yang ditandai merah di bawah ini.
                        </div>
                    )}

                    {/* Pilihan Film */}
                    <div>
                        <label
                            htmlFor="film_id"
                            className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                        >
                            Film yang Ditayangkan
                        </label>
                        <select
                            id="film_id"
                            value={data.film_id}
                            onChange={(e) => setData('film_id', e.target.value)}
                            className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        >
                            <option value="">-- Pilih Film --</option>
                            {films.map((film) => (
                                <option key={film.id} value={film.id}>
                                    {film.judul} ({film.status_tayang})
                                </option>
                            ))}
                        </select>
                        {errors.film_id && (
                            <p className="mt-1.5 text-xs text-red-400">{errors.film_id}</p>
                        )}
                    </div>

                    {/* Nama Studio */}
                    <div>
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                            <label
                                htmlFor="nama_studio"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
                            >
                                Nama Studio
                            </label>
                            <div className="flex items-center gap-1.5">
                                {PILIHAN_STUDIO.map((studio) => (
                                    <button
                                        key={studio}
                                        type="button"
                                        onClick={() => setData('nama_studio', studio)}
                                        className={`px-2 py-0.5 text-[11px] border transition-colors cursor-pointer ${
                                            data.nama_studio === studio
                                                ? 'border-[#E5C185] text-[#E5C185] bg-[#E5C185]/10'
                                                : 'border-stone-800 text-stone-400 hover:text-stone-200'
                                        }`}
                                    >
                                        {studio}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <input
                            id="nama_studio"
                            type="text"
                            value={data.nama_studio}
                            onChange={(e) => setData('nama_studio', e.target.value)}
                            className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />
                        {errors.nama_studio && (
                            <p className="mt-1.5 text-xs text-red-400">{errors.nama_studio}</p>
                        )}
                    </div>

                    {/* Tanggal & Jam Mulai */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label
                                htmlFor="tanggal"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Tanggal Tayang
                            </label>
                            <input
                                id="tanggal"
                                type="date"
                                value={data.tanggal}
                                onChange={(e) => setData('tanggal', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.tanggal && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.tanggal}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="jam_mulai"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Jam Mulai (WIB)
                            </label>
                            <input
                                id="jam_mulai"
                                type="time"
                                value={data.jam_mulai}
                                onChange={(e) => setData('jam_mulai', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.jam_mulai && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.jam_mulai}</p>
                            )}
                        </div>
                    </div>

                    {/* Harga Tiket & Kapasitas Kursi */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label
                                htmlFor="harga_tiket"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Harga Tiket (Rp)
                            </label>
                            <input
                                id="harga_tiket"
                                type="number"
                                min="10000"
                                step="1000"
                                value={data.harga_tiket}
                                onChange={(e) => setData('harga_tiket', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.harga_tiket && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.harga_tiket}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="total_kursi"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Kapasitas Kursi
                            </label>
                            <input
                                id="total_kursi"
                                type="number"
                                min="10"
                                max="200"
                                value={data.total_kursi}
                                onChange={(e) => setData('total_kursi', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.total_kursi && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.total_kursi}</p>
                            )}
                        </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-stone-800">
                        <Link
                            href={route('jadwal.index')}
                            className="px-4 py-2.5 text-xs text-stone-400 hover:text-[#F5F2EE] transition-colors"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                        >
                            {processing ? 'Menyimpan perubahan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
'@

# 3. Komponen BarisJadwal.jsx dengan konfirmasi hapus interaktif berbasis useState
Write-ProjectFile "resources\js\components\BarisJadwal.jsx" @'
import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';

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
    const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);

    const terjual = Number(jadwal.kursi_terjual_count ?? 0);
    const total = Number(jadwal.total_kursi ?? 40);
    const sisa = Math.max(0, total - terjual);
    const penuh = sisa === 0;

    function handleHapus() {
        router.delete(route('jadwal.destroy', jadwal.id), {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setKonfirmasiHapus(false);
            },
        });
    }

    return (
        <article className="bg-[#1C1815] border border-stone-800/80 hover:border-[#E5C185]/40 transition-colors p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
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
                            <span className="text-lg font-bold text-[#F5F2EE]">
                                Film tidak tersedia
                            </span>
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
                        <>
                            <Link
                                href={route('jadwal.edit', jadwal.id)}
                                className="inline-flex items-center justify-center border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-xs font-medium px-3.5 py-2.5 transition-colors"
                            >
                                Ubah
                            </Link>

                            {!konfirmasiHapus && (
                                <button
                                    type="button"
                                    onClick={() => setKonfirmasiHapus(true)}
                                    className="inline-flex items-center justify-center border border-red-500/40 hover:bg-red-500/15 text-red-400 text-xs font-medium px-3.5 py-2.5 transition-colors cursor-pointer"
                                >
                                    Hapus
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            {canKelola && konfirmasiHapus && (
                <div className="mt-4 pt-4 border-t border-red-500/25 flex flex-wrap items-center justify-between gap-3 bg-red-500/5 px-4 py-3">
                    <p className="text-xs text-red-200">
                        Yakin ingin menghapus jadwal{' '}
                        <strong>
                            {jadwal.film?.judul} ({jadwal.nama_studio},{' '}
                            {String(jadwal.jam_mulai || '').slice(0, 5)} WIB)
                        </strong>
                        ?
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={handleHapus}
                            className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors cursor-pointer"
                        >
                            {menghapus ? 'Menghapus...' : 'Ya, Hapus'}
                        </button>
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={() => setKonfirmasiHapus(false)}
                            className="border border-stone-700 text-stone-300 hover:text-white text-xs px-3 py-1.5 transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            )}
        </article>
    );
}
'@

# 4. Halaman Rincian Jadwal: resources/js/pages/jadwal/show.jsx (tambah konfirmasi hapus useState)
Write-ProjectFile "resources\js\pages\jadwal\show.jsx" @'
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
    const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);

    const setTerisi = new Set(kursiTerisi);
    const totalKursi = Number(jadwal.total_kursi ?? 40);
    const sisaKursi = Math.max(0, totalKursi - kursiTerisi.length);
    const daftarPemesanan = jadwal.pemesanans || [];

    function handleHapus() {
        router.delete(route('jadwal.destroy', jadwal.id), {
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setKonfirmasiHapus(false);
            },
        });
    }

    return (
        <AppLayout>
            <Head title={judul || 'Rincian Jadwal'} />

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <Link
                    href={route('jadwal.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                >
                    <span>←</span>
                    <span>Kembali ke Daftar Jadwal</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    {can?.ubah && (
                        <Link
                            href={route('jadwal.edit', jadwal.id)}
                            className="inline-flex items-center gap-1.5 border border-[#E5C185]/60 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                        >
                            Ubah Jadwal
                        </Link>
                    )}

                    {can?.hapus && !konfirmasiHapus && (
                        <button
                            type="button"
                            onClick={() => setKonfirmasiHapus(true)}
                            className="inline-flex items-center gap-1.5 border border-red-500/40 hover:bg-red-500/15 text-red-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            Hapus Jadwal
                        </button>
                    )}
                </div>
            </div>

            {can?.hapus && konfirmasiHapus && (
                <div className="mb-8 border border-red-500/35 bg-red-500/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-red-200">
                        Konfirmasi penghapusan: seluruh data jadwal tayang ini akan dihapus permanen.
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={handleHapus}
                            className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            {menghapus ? 'Menghapus...' : 'Ya, Hapus Jadwal'}
                        </button>
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={() => setKonfirmasiHapus(false)}
                            className="border border-stone-700 text-stone-300 hover:text-white text-xs px-3.5 py-2 transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            )}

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

# 5. Feature Test Inertia Pertemuan 6: tests/Feature/JadwalFormInertiaTest.php
Write-ProjectFile "tests\Feature\JadwalFormInertiaTest.php" @'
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