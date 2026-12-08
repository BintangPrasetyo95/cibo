import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';

export default function BarisFilm({ film, canTambah }) {
    const [konfirmasi, setKonfirmasi] = useState(false);

    const status = film.status_tayang?.toLowerCase() || '';
    const statusColor =
        status === 'tayang'
            ? 'text-[#E5C185]'
            : status === 'segera'
              ? 'text-stone-300'
              : 'text-stone-500';

    return (
        <article
            onClick={() => router.visit(route('film.show', film.id))}
            className="relative overflow-hidden bg-[#1C1815] aspect-[3/4] flex flex-col justify-between group cursor-pointer"
        >
            {/* Background Poster / Placeholder */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#2B241F] via-[#1C1815] to-[#14110F] transition-transform duration-700 ease-out group-hover:scale-105">
                {film.poster_url ? (
                    <img
                        src={film.poster_url}
                        alt={film.judul}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-8xl font-bold tracking-widest text-[#F5F2EE]/[0.04] select-none">
                            {film.judul?.charAt(0)?.toUpperCase() || 'C'}
                        </span>
                    </div>
                )}
            </div>

            {/* Gradient Overlay agar teks selalu terbaca */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/65 to-transparent" />

            {/* Top Meta */}
            <div className="relative z-10 p-5 flex items-center justify-end text-[11px] tracking-wide">
                <span className={`uppercase tracking-widest font-semibold ${statusColor}`}>
                    {film.status_tayang}
                </span>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 p-5 pt-16">
                <h3 className="font-semibold text-xl text-[#F5F2EE] mb-1.5 group-hover:text-[#E5C185] transition-colors line-clamp-1 tracking-tight">
                    {film.judul}
                </h3>

                <p className="text-stone-300/80 text-xs leading-relaxed line-clamp-2 mb-4">
                    {film.sinopsis}
                </p>

                <div
                    className="flex items-center justify-between text-xs pt-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center gap-4">
                        {canTambah && (
                            <Link
                                href={route('film.edit', film.id)}
                                className="text-stone-300 hover:text-white transition-colors"
                            >
                                Ubah
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-stone-400">
                            {film.jadwals ? film.jadwals.length : 0} Jadwal
                        </span>

                        {canTambah && (
                            <>
                                {konfirmasi ? (
                                    <div className="flex items-center gap-2.5">
                                        <Link
                                            href={route('film.destroy', film.id)}
                                            method="delete"
                                            as="button"
                                            className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                                        >
                                            Ya, Hapus
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setKonfirmasi(false)}
                                            className="text-stone-400 hover:text-white cursor-pointer"
                                        >
                                            Batal
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setKonfirmasi(true)}
                                        className="text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                                    >
                                        Hapus
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
