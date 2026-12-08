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