import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Show({ film, can }) {
    const [konfirmasi, setKonfirmasi] = useState(false);
    const [jadwalDipilih, setJadwalDipilih] = useState(null);
    const [jumlahTiket, setJumlahTiket] = useState(1);
    const [pesanSukses, setPesanSukses] = useState(null);

    const status = film.status_tayang?.toLowerCase() || '';
    const statusColor =
        status === 'tayang'
            ? 'text-[#E5C185]'
            : status === 'segera'
              ? 'text-stone-300'
              : 'text-stone-500';

    return (
        <AppLayout>
            <Head title={film.judul} />

            <div className="w-full">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
                    <div className="w-full lg:w-80 xl:w-96 shrink-0 space-y-4 lg:sticky lg:top-24">
                        <Link
                            href={route('film.index')}
                            className="inline-flex items-center px-4 py-2 bg-[#2C2623] hover:bg-[#38302C] text-stone-200 text-xs font-medium transition-colors"
                        >
                            Kembali
                        </Link>

                        <div className="w-full aspect-video lg:aspect-[2/3] lg:max-h-[calc(100vh-10rem)] overflow-hidden bg-gradient-to-br from-[#2B241F] via-[#1C1815] to-[#14110F] flex items-center justify-center">
                            {film.poster_url ? (
                                <img
                                    src={film.poster_url}
                                    alt={film.judul}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-8xl font-bold tracking-widest text-[#F5F2EE]/[0.05] select-none">
                                    {film.judul?.charAt(0)?.toUpperCase() || 'C'}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 min-w-0 w-full space-y-8 lg:pt-12">
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400 mb-3">
                                <span>
                                    {film.genre} &middot; {film.usia_rating} &middot; {film.durasi_menit} Menit
                                </span>
                                <span className={`uppercase tracking-widest font-semibold ${statusColor}`}>
                                    {film.status_tayang}
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight mb-6">
                                {film.judul}
                            </h1>

                            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-stone-500 mb-2">
                                Sinopsis
                            </h4>
                            <p className="text-stone-300 leading-relaxed text-sm">
                                {film.sinopsis}
                            </p>
                        </div>

                    <div>
                        <h4 className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-4">
                            Jadwal Tayang
                        </h4>
                        {film.jadwals && film.jadwals.length > 0 ? (
                            <div className="overflow-x-auto bg-[#14110F]">
                                <table className="min-w-full text-xs">
                                    <thead className="text-zinc-500">
                                        <tr>
                                            <th className="px-5 py-3.5 text-left font-medium">Studio</th>
                                            <th className="px-5 py-3.5 text-left font-medium">Tanggal</th>
                                            <th className="px-5 py-3.5 text-left font-medium">Jam Mulai</th>
                                            <th className="px-5 py-3.5 text-left font-medium">Harga Tiket</th>
                                            <th className="px-5 py-3.5 text-right font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.04]">
                                        {film.jadwals.map((j) => (
                                            <tr key={j.id} className="hover:bg-white/[0.02] transition-colors">
                                                <td className="px-5 py-3.5 font-medium text-white">{j.nama_studio}</td>
                                                <td className="px-5 py-3.5 text-zinc-400">{j.tanggal}</td>
                                                <td className="px-5 py-3.5 text-zinc-400">
                                                    {j.jam_mulai ? j.jam_mulai.substring(0, 5) : ''} WIB
                                                </td>
                                                <td className="px-5 py-3.5 font-medium text-white">
                                                    Rp {Number(j.harga_tiket).toLocaleString('id-ID')}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setJadwalDipilih(j);
                                                            setJumlahTiket(1);
                                                            setPesanSukses(null);
                                                        }}
                                                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#221E1B] font-semibold px-3.5 py-1.5 text-xs transition-colors cursor-pointer"
                                                    >
                                                        Pesan Tiket
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-xs text-zinc-500 py-4">
                                Belum ada jadwal tayang aktif untuk film ini.
                            </p>
                        )}

                        {pesanSukses && (
                            <div className="mt-4 bg-[#E5C185]/15 px-4 py-3 text-xs text-[#E5C185] font-medium">
                                {pesanSukses}
                            </div>
                        )}
                    </div>

                    {jadwalDipilih && (
                        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="w-full max-w-md bg-[#1C1815] p-6 space-y-5">
                                <div>
                                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E5C185]">
                                        Konfirmasi Pemesanan
                                    </span>
                                    <h3 className="text-xl font-bold text-[#F5F2EE] mt-1">
                                        {film.judul}
                                    </h3>
                                    <p className="text-xs text-stone-400 mt-1">
                                        {jadwalDipilih.nama_studio} &middot; {jadwalDipilih.tanggal} &middot;{' '}
                                        {jadwalDipilih.jam_mulai ? jadwalDipilih.jam_mulai.substring(0, 5) : ''} WIB
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-stone-300 mb-2">
                                        Jumlah Tiket
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setJumlahTiket((n) => Math.max(1, n - 1))}
                                            className="w-9 h-9 bg-[#2C2623] hover:bg-[#38302C] text-white font-semibold cursor-pointer"
                                        >
                                            -
                                        </button>
                                        <span className="w-10 text-center text-sm font-semibold text-white">
                                            {jumlahTiket}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setJumlahTiket((n) => Math.min(10, n + 1))}
                                            className="w-9 h-9 bg-[#2C2623] hover:bg-[#38302C] text-white font-semibold cursor-pointer"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 text-sm">
                                    <span className="text-stone-400 text-xs">Total Bayar</span>
                                    <span className="font-bold text-[#E5C185]">
                                        Rp {(Number(jadwalDipilih.harga_tiket) * jumlahTiket).toLocaleString('id-ID')}
                                    </span>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setJadwalDipilih(null)}
                                        className="px-4 py-2 bg-[#2C2623] hover:bg-[#38302C] text-xs font-medium text-stone-200 cursor-pointer"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPesanSukses(
                                                `Pesanan ${jumlahTiket} tiket untuk ${jadwalDipilih.nama_studio} (${jadwalDipilih.tanggal}) siap diproses.`
                                            );
                                            setJadwalDipilih(null);
                                        }}
                                        className="px-5 py-2 bg-[#E5C185] hover:bg-[#edd09e] text-[#221E1B] text-xs font-semibold cursor-pointer"
                                    >
                                        Konfirmasi
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                        {(can?.ubah || can?.hapus) && (
                            <div className="pt-4 flex flex-wrap justify-end items-center gap-4 text-sm">
                                {can?.ubah && (
                                    <Link
                                        href={route('film.edit', film.id)}
                                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] font-semibold px-4 py-2 text-xs transition-colors"
                                    >
                                        Ubah Film
                                    </Link>
                                )}

                                {can?.hapus && (
                                    <div>
                                        {konfirmasi ? (
                                            <div className="flex items-center gap-3">
                                                <span className="text-rose-400 text-xs font-medium">Hapus permanen?</span>
                                                <Link
                                                    href={route('film.destroy', film.id)}
                                                    method="delete"
                                                    as="button"
                                                    className="text-rose-400 hover:text-rose-300 font-semibold text-xs cursor-pointer"
                                                >
                                                    Ya, Hapus
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setKonfirmasi(false)}
                                                    className="text-zinc-500 hover:text-zinc-300 text-xs cursor-pointer"
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setKonfirmasi(true)}
                                                className="text-zinc-500 hover:text-rose-400 font-medium px-2 py-2 text-xs transition-colors cursor-pointer"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
