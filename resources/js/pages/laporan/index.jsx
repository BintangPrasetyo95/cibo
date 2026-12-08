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
                                            {row.tanggal} â€¢ {row.jam_mulai} WIB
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