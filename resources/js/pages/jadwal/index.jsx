import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import BarisJadwal from '@/components/BarisJadwal';
import Kosong from '@/components/Kosong';

export default function Index({ jadwals, films = [], judul, can, filters = {} }) {
    const { auth } = usePage().props;
    const izin = auth?.can || {};
    const isAdmin = Boolean(can?.tambah);
    const isKasir = !isAdmin && Boolean(izin.kelolaPemesanan);

    const [studio, setStudio] = useState(filters.studio || '');
    const filmAktif = filters.film_id || '';
    const tanggalAktif = filters.tanggal || '';

    const adaFilterAktif = Boolean(studio || filmAktif || tanggalAktif);
    const totalJadwal = jadwals?.total ?? jadwals?.data?.length ?? 0;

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

            <div className="flex flex-wrap justify-between items-end gap-6 mb-8">
                <div className="max-w-2xl">
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        {isAdmin
                            ? 'MANAJEMEN JADWAL STUDIO'
                            : isKasir
                              ? 'PILIH JADWAL LOKET'
                              : 'JADWAL STUDIO'}
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-tight">
                        Jadwal tayang bioskop.
                    </h1>
                    <p className="text-sm text-stone-400 mt-2">
                        {isAdmin
                            ? 'Atur jam tayang, kapasitas studio, dan harga tiket untuk seluruh film aktif.'
                            : isKasir
                              ? 'Pilih sesi tayang untuk melihat sisa kursi dan langsung menerbitkan tiket penonton.'
                              : 'Lihat jam tayang tersedia berdasarkan film, tanggal, atau nama studio.'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="bg-[#1C1815] border border-stone-800 px-4 py-2 text-xs">
                        <span className="text-stone-500">Total Sesi: </span>
                        <span className="font-bold text-[#E5C185]">{totalJadwal}</span>
                    </div>

                    {isAdmin && (
                        <Link
                            href={route('jadwal.create')}
                            className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-4 py-2.5 transition-colors"
                        >
                            <span>+</span>
                            <span>Tambah Jadwal</span>
                        </Link>
                    )}

                    {isKasir && (
                        <Link
                            href={route('pemesanan.create')}
                            className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-4 py-2.5 transition-colors"
                        >
                            <span>+</span>
                            <span>Buka Loket Tiket</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* Filter Jadwal: Film, Tanggal, dan Studio */}
            <div className="bg-[#1C1815] border border-stone-800/90 p-4 sm:p-5 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                    <div className="md:col-span-4">
                        <label
                            htmlFor="filter-film"
                            className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5"
                        >
                            Film
                        </label>
                        <select
                            id="filter-film"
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
                        <label
                            htmlFor="filter-tanggal"
                            className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5"
                        >
                            Tanggal Tayang
                        </label>
                        <input
                            id="filter-tanggal"
                            type="date"
                            aria-label="Filter Tanggal Jadwal"
                            value={tanggalAktif}
                            onChange={(e) =>
                                terapkanFilter(filmAktif, e.target.value, studio)
                            }
                            className="w-full bg-[#14110F] text-stone-200 text-xs px-3 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />
                    </div>

                    <form onSubmit={handleCariStudio} className="md:col-span-4">
                        <label
                            htmlFor="filter-studio"
                            className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5"
                        >
                            Cari Studio
                        </label>
                        <div className="flex gap-2">
                            <input
                                id="filter-studio"
                                type="search"
                                value={studio}
                                onChange={(e) => {
                                    setStudio(e.target.value);
                                    if (e.target.value === '') {
                                        terapkanFilter(filmAktif, tanggalAktif, '');
                                    }
                                }}
                                placeholder="Contoh: Studio 1, Premiere..."
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            <button
                                type="submit"
                                className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer shrink-0"
                            >
                                Cari
                            </button>
                        </div>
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
                <div className="mt-10 flex justify-center flex-wrap gap-2">
                    {jadwals.links.map((link, idx) => (
                        <Link
                            key={idx}
                            href={link.url || '#'}
                            className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                                link.active
                                    ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185] font-semibold'
                                    : 'bg-[#1C1815] text-stone-400 border-stone-800 hover:text-[#F5F2EE]'
                            } ${!link.url ? 'opacity-35 cursor-not-allowed pointer-events-none' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AppLayout>
    );
}