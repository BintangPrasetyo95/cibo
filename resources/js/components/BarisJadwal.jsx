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
                    <span className="text-stone-600">â€¢</span>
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