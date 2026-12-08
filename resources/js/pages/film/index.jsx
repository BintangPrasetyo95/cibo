import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import BarisFilm from '@/components/BarisFilm';
import Kosong from '@/components/Kosong';

export default function Index({ films, judul, can, filters = {} }) {
    const [cari, setCari] = useState(filters.cari || '');
    const statusAktif = filters.status || '';
    const ratingAktif = filters.rating || '';
    const tanggalAktif = filters.tanggal || '';

    const adaFilterAktif = Boolean(cari || statusAktif || ratingAktif || tanggalAktif);

    function terapkanFilter(nextCari, nextStatus, nextRating, nextTanggal) {
        router.get(
            route('film.index'),
            {
                ...(nextCari ? { cari: nextCari } : {}),
                ...(nextStatus ? { status: nextStatus } : {}),
                ...(nextRating ? { rating: nextRating } : {}),
                ...(nextTanggal ? { tanggal: nextTanggal } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    }

    function handleCari(e) {
        e.preventDefault();
        terapkanFilter(cari, statusAktif, ratingAktif, tanggalAktif);
    }

    function handleReset() {
        setCari('');
        terapkanFilter('', '', '', '');
    }

    const spotlight =
        films.data.find((f) => f.status_tayang?.toLowerCase() === 'tayang') ||
        films.data[0] ||
        null;

    return (
        <AppLayout>
            <Head title={judul || 'Katalog Film'} />

            <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
                <div className="max-w-xl">
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-tight">
                        Film pilihan minggu ini.
                    </h1>
                </div>

                {can?.tambah && (
                    <Link
                        href={route('film.create')}
                        className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold tracking-wide px-4 py-2.5 transition-colors"
                    >
                        <span>+</span>
                        <span>Tambah Film</span>
                    </Link>
                )}
            </div>

            {/* Spotlight Film */}
            {spotlight && (
                <Link
                    href={route('film.show', spotlight.id)}
                    className="block mb-12 overflow-hidden bg-[#1C1815] relative group min-h-[240px] sm:min-h-[280px] lg:min-h-[340px] flex items-end"
                >
                    {spotlight.poster_url && (
                        <img
                            src={spotlight.poster_url}
                            alt={spotlight.judul}
                            className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#181412] via-[#1C1815]/80 to-transparent" />
                    <svg
                        className="absolute right-0 top-0 h-full w-2/3 text-[#E5C185]/[0.06] pointer-events-none"
                        viewBox="0 0 600 340"
                        fill="none"
                    >
                        <path
                            d="M40 300C180 140 320 340 480 120C540 40 600 80 640 40"
                            stroke="currentColor"
                            strokeWidth="1.5"
                        />
                        <path
                            d="M100 340C240 180 380 360 540 160"
                            stroke="currentColor"
                            strokeWidth="1"
                        />
                    </svg>

                    <div className="relative z-10 w-full p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2.5">
                                HOT
                            </span>
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F2EE] group-hover:text-[#E5C185] transition-colors tracking-tight mb-2.5">
                                {spotlight.judul}
                            </h2>
                            <p className="text-sm text-stone-300/80 leading-relaxed line-clamp-2">
                                {spotlight.sinopsis}
                            </p>
                        </div>

                        <div className="shrink-0">
                            <span className="inline-block bg-[#E5C185] group-hover:bg-[#edd09e] text-[#221E1B] text-xs font-semibold px-5 py-2.5 transition-colors">
                                Lihat Jadwal
                            </span>
                        </div>
                    </div>
                </Link>
            )}

            {/* Pencarian Bertingkat & Filter (ILIKE + Status + Rating Umur + Tanggal Tayang) */}
            <div className="space-y-4 mb-10">
                <form onSubmit={handleCari} className="w-full relative">
                    <svg
                        className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                    </svg>
                    <input
                        type="search"
                        value={cari}
                        onChange={(e) => {
                            setCari(e.target.value);
                            if (e.target.value === '') {
                                terapkanFilter('', statusAktif, ratingAktif, tanggalAktif);
                            }
                        }}
                        placeholder="Cari judul atau genre film..."
                        className="w-full rounded-md pl-11 pr-4 py-3 text-sm text-[#F5F2EE] placeholder-stone-500 bg-[#1C1815] focus:outline-none focus:ring-1 focus:ring-[#E5C185]/40"
                    />
                </form>

                <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            { label: 'Semua', value: '' },
                            { label: 'Sedang Tayang', value: 'tayang' },
                            { label: 'Segera', value: 'segera' },
                        ].map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() =>
                                    terapkanFilter(cari, tab.value, ratingAktif, tanggalAktif)
                                }
                                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                    statusAktif === tab.value
                                        ? 'bg-[#E5C185] text-[#221E1B] font-semibold'
                                        : 'bg-[#1C1815] text-stone-400 hover:text-[#F5F2EE]'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter Rating Umur"
                            value={ratingAktif}
                            onChange={(e) =>
                                terapkanFilter(cari, statusAktif, e.target.value, tanggalAktif)
                            }
                            className="bg-[#1C1815] text-stone-300 text-xs px-3 py-2 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        >
                            <option value="">Semua Rating</option>
                            <option value="SU">SU (Semua Umur)</option>
                            <option value="13+">13+</option>
                            <option value="17+">17+</option>
                            <option value="21+">21+</option>
                        </select>

                        <input
                            type="date"
                            aria-label="Filter Tanggal Tayang"
                            value={tanggalAktif}
                            onChange={(e) =>
                                terapkanFilter(cari, statusAktif, ratingAktif, e.target.value)
                            }
                            className="bg-[#1C1815] text-stone-300 text-xs px-3 py-2 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />

                        {adaFilterAktif && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="px-3 py-2 text-xs text-[#E5C185] border border-[#E5C185]/40 hover:bg-[#E5C185]/10 transition-colors cursor-pointer"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {films.data.map((f) => (
                    <BarisFilm key={f.id} film={f} canTambah={can?.tambah} />
                ))}

                {films.data.length === 0 && (
                    <Kosong
                        pesan={
                            adaFilterAktif
                                ? 'Tidak ada film yang cocok dengan pencarian atau filter.'
                                : 'Belum ada data film terdaftar.'
                        }
                        aksi={
                            adaFilterAktif ? (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                                >
                                    Tampilkan Semua Film
                                </button>
                            ) : can?.tambah ? (
                                <Link
                                    href={route('film.create')}
                                    className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                                >
                                    + Tambah Film
                                </Link>
                            ) : null
                        }
                    />
                )}
            </div>

            {films.links && films.links.length > 3 && (
                <div className="mt-14 flex justify-center flex-wrap gap-2">
                    {films.links.map((link, idx) => (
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