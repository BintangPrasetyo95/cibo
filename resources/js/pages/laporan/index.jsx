import React, { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Index({
    ringkasan,
    rekapFilm = [],
    rekapStudio = [],
    transaksiTerbaru = [],
    judul,
}) {
    const [tabAktif, setTabAktif] = useState('ringkasan');
    const [cariStudio, setCariStudio] = useState('');

    const pendapatanTertinggi = useMemo(() => {
        return Math.max(1, ...rekapFilm.map((f) => Number(f.pendapatan || 0)));
    }, [rekapFilm]);

    const studioTersaring = useMemo(() => {
        const q = cariStudio.trim().toLowerCase();
        if (!q) return rekapStudio;
        return rekapStudio.filter(
            (row) =>
                String(row.nama_studio || '').toLowerCase().includes(q) ||
                String(row.film_judul || '').toLowerCase().includes(q) ||
                String(row.tanggal || '').toLowerCase().includes(q)
        );
    }, [rekapStudio, cariStudio]);

    return (
        <AppLayout>
            <Head title={judul || 'Dashboard & Laporan Admin'} />

            {/* Header Eksekutif Admin */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        PANEL ADMINISTRATOR
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-tight">
                        Dashboard & Laporan.
                    </h1>
                    <p className="mt-2 text-xs sm:text-sm text-stone-400 max-w-2xl">
                        Pantau performa pendapatan tiket, tingkat okupansi studio, dan kelola katalog film serta jadwal tayang dari satu ruang kendali.
                    </p>
                </div>

                {/* Tombol Aksi Cepat Admin */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href={route('film.create')}
                        className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors"
                    >
                        <span>+</span>
                        <span>Tambah Film</span>
                    </Link>
                    <Link
                        href={route('jadwal.create')}
                        className="inline-flex items-center gap-1.5 border border-[#E5C185]/50 hover:bg-[#E5C185]/10 text-[#E5C185] text-xs font-semibold px-4 py-2.5 transition-colors"
                    >
                        <span>+</span>
                        <span>Tambah Jadwal</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 border border-stone-700 hover:border-stone-500 text-stone-300 hover:text-[#F5F2EE] text-xs font-medium px-4 py-2.5 transition-colors cursor-pointer"
                    >
                        Cetak Ringkasan
                    </button>
                </div>
            </div>

            {/* 4 Kartu KPI Utama */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div className="bg-[#1C1815] border border-[#E5C185]/25 p-5 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                            Pendapatan Lunas
                        </span>
                        <span className="w-2 h-2 rounded-full bg-[#E5C185]" />
                    </div>
                    <p className="text-2xl font-bold text-[#E5C185] tracking-tight">
                        {formatRupiah(ringkasan?.total_pendapatan)}
                    </p>
                    <p className="mt-2 text-[11px] text-stone-500">
                        Dari {ringkasan?.total_tiket_lunas ?? 0} tiket terkonfirmasi lunas
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                            Rata-rata Okupansi
                        </span>
                        <span className="text-[11px] font-semibold text-[#E5C185]">
                            {ringkasan?.rata_okupansi ?? 0}%
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-[#F5F2EE] tracking-tight">
                        {ringkasan?.rata_okupansi ?? 0}%
                    </p>
                    <div className="mt-3 w-full h-1.5 bg-[#14110F] overflow-hidden">
                        <div
                            className="h-full bg-[#E5C185] transition-all"
                            style={{
                                width: `${Math.min(100, Number(ringkasan?.rata_okupansi ?? 0))}%`,
                            }}
                        />
                    </div>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                            Katalog & Jadwal Aktif
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-[#F5F2EE] tracking-tight">
                        {ringkasan?.total_film ?? rekapFilm.length}{' '}
                        <span className="text-xs font-normal text-stone-400">film</span>
                        <span className="mx-2 text-stone-700">/</span>
                        {ringkasan?.total_jadwal ?? rekapStudio.length}{' '}
                        <span className="text-xs font-normal text-stone-400">jadwal</span>
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[11px]">
                        <Link href={route('film.index')} className="text-[#E5C185] hover:underline">
                            Kelola Film â†’
                        </Link>
                        <Link
                            href={route('jadwal.index')}
                            className="text-stone-400 hover:text-[#E5C185]"
                        >
                            Kelola Jadwal â†’
                        </Link>
                    </div>
                </div>

                <div className="bg-[#1C1815] border border-stone-800/80 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                            Pembatalan Tiket
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-red-400 tracking-tight">
                        {ringkasan?.total_tiket_batal ?? 0}{' '}
                        <span className="text-xs font-normal text-stone-400">transaksi</span>
                    </p>
                    <div className="mt-2 text-[11px]">
                        <Link
                            href={route('pemesanan.index', { status: 'batal' })}
                            className="text-stone-400 hover:text-[#E5C185] transition-colors"
                        >
                            Tinjau & bersihkan riwayat batal â†’
                        </Link>
                    </div>
                </div>
            </div>

            {/* Navigasi Tab Sub-Laporan */}
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-800 pb-3 mb-8">
                {[
                    { id: 'ringkasan', label: 'Performa Film & Transaksi Terbaru' },
                    { id: 'studio', label: `Okupansi Studio (${rekapStudio.length})` },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTabAktif(tab.id)}
                        className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            tabAktif === tab.id
                                ? 'bg-[#E5C185] text-[#14110F] font-semibold'
                                : 'bg-[#1C1815] text-stone-400 hover:text-[#F5F2EE]'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {tabAktif === 'ringkasan' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Kolom Kiri (7): Tabel & Bar Performa Film */}
                    <div className="lg:col-span-7 bg-[#1C1815] border border-stone-800/80 p-6">
                        <div className="flex justify-between items-center mb-5">
                            <div>
                                <h2 className="text-base font-bold text-[#F5F2EE]">
                                    Pendapatan & Penjualan per Film
                                </h2>
                                <p className="text-xs text-stone-400">
                                    Diurutkan berdasarkan kontribusi pendapatan tertinggi.
                                </p>
                            </div>
                        </div>

                        {rekapFilm.length === 0 ? (
                            <Kosong pesan="Belum ada data film untuk direkapitulasi." />
                        ) : (
                            <div className="space-y-4">
                                {rekapFilm.map((item) => {
                                    const rasio = Math.round(
                                        (Number(item.pendapatan || 0) / pendapatanTertinggi) * 100
                                    );
                                    return (
                                        <div
                                            key={item.id}
                                            className="p-4 bg-[#14110F] border border-stone-800/80 hover:border-stone-700 transition-colors"
                                        >
                                            <div className="flex flex-wrap justify-between items-baseline gap-2 mb-2">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={route('film.show', item.id)}
                                                        className="text-sm font-bold text-[#F5F2EE] hover:text-[#E5C185] transition-colors"
                                                    >
                                                        {item.judul}
                                                    </Link>
                                                    <span className="ml-2 text-[11px] text-stone-500">
                                                        {item.genre} â€¢ {item.jumlah_jadwal} jadwal
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-sm font-bold text-[#E5C185]">
                                                        {formatRupiah(item.pendapatan)}
                                                    </span>
                                                    <span className="ml-2 text-[11px] text-stone-400">
                                                        ({item.tiket_terjual} tiket)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="w-full h-1.5 bg-stone-900 overflow-hidden">
                                                <div
                                                    className="h-full bg-[#E5C185]"
                                                    style={{ width: `${Math.max(2, rasio)}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Kolom Kanan (5): Pemantau Transaksi Loket Terbaru */}
                    <div className="lg:col-span-5 bg-[#1C1815] border border-stone-800/80 p-6 h-fit">
                        <div className="flex justify-between items-center mb-5">
                            <div>
                                <h2 className="text-base font-bold text-[#F5F2EE]">
                                    Aktivitas Loket Terbaru
                                </h2>
                                <p className="text-xs text-stone-400">
                                    8 transaksi pemesanan tiket terakhir.
                                </p>
                            </div>
                            <Link
                                href={route('pemesanan.index')}
                                className="text-xs text-[#E5C185] hover:underline"
                            >
                                Lihat semua
                            </Link>
                        </div>

                        {transaksiTerbaru.length === 0 ? (
                            <Kosong pesan="Belum ada transaksi tercatat." />
                        ) : (
                            <div className="divide-y divide-stone-800/70">
                                {transaksiTerbaru.map((trx) => (
                                    <Link
                                        key={trx.id}
                                        href={route('pemesanan.show', trx.id)}
                                        className="py-3.5 flex items-center justify-between gap-3 hover:bg-stone-900/40 px-2 -mx-2 transition-colors"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-semibold text-[#E5C185]">
                                                    {trx.kode_booking}
                                                </span>
                                                <span className="text-[10px] px-1.5 py-0.5 bg-stone-800 text-stone-200 font-semibold">
                                                    {trx.nomor_kursi}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[#F5F2EE] font-medium truncate mt-0.5">
                                                {trx.nama_pemesan} â€” {trx.film_judul}
                                            </p>
                                            <p className="text-[11px] text-stone-500">
                                                {trx.nama_studio} â€¢ Kasir: {trx.petugas}
                                            </p>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-semibold text-[#F5F2EE]">
                                                {formatRupiah(trx.total_bayar)}
                                            </p>
                                            <span
                                                className={`inline-block mt-1 px-1.5 py-0.5 text-[10px] uppercase font-bold ${
                                                    trx.status_bayar === 'batal'
                                                        ? 'bg-red-500/15 text-red-400'
                                                        : 'bg-emerald-500/15 text-emerald-400'
                                                }`}
                                            >
                                                {trx.status_bayar}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* Tab 2: Tabel Okupansi per Jadwal Studio + Pencarian Cepat */
                <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-[#F5F2EE]">
                                Okupansi Kursi per Studio & Jadwal
                            </h2>
                            <p className="text-xs text-stone-400">
                                Pantau keterisian kursi (A1â€“D10) dan pendapatan pada setiap jadwal tayang.
                            </p>
                        </div>

                        <input
                            type="search"
                            value={cariStudio}
                            onChange={(e) => setCariStudio(e.target.value)}
                            placeholder="Filter studio, film, atau tanggal..."
                            className="w-full sm:w-72 bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                        />
                    </div>

                    {studioTersaring.length === 0 ? (
                        <Kosong pesan="Tidak ada jadwal studio yang cocok dengan kata kunci." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                                    <tr>
                                        <th className="py-3 pr-4">Studio</th>
                                        <th className="py-3 pr-4">Film</th>
                                        <th className="py-3 pr-4">Tanggal & Jam</th>
                                        <th className="py-3 pr-4">Kursi Terisi</th>
                                        <th className="py-3 pr-4">Okupansi</th>
                                        <th className="py-3 pr-4 text-right">Pendapatan</th>
                                        <th className="py-3 text-right">Rincian</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-800/60 text-stone-200">
                                    {studioTersaring.map((row) => (
                                        <tr key={row.id} className="hover:bg-stone-900/40">
                                            <td className="py-3.5 pr-4 font-semibold text-[#E5C185]">
                                                {row.nama_studio}
                                            </td>
                                            <td className="py-3.5 pr-4 text-[#F5F2EE] font-medium">
                                                {row.film_judul}
                                            </td>
                                            <td className="py-3.5 pr-4 text-stone-400">
                                                {row.tanggal} â€¢ {row.jam_mulai} WIB
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                {row.terjual} / {row.total_kursi}
                                            </td>
                                            <td className="py-3.5 pr-4 w-40">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 bg-[#14110F] overflow-hidden">
                                                        <div
                                                            className="h-full bg-[#E5C185]"
                                                            style={{
                                                                width: `${Math.min(100, row.okupansi_persen)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="font-semibold w-10 text-right">
                                                        {row.okupansi_persen}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-semibold text-[#F5F2EE]">
                                                {formatRupiah(row.pendapatan)}
                                            </td>
                                            <td className="py-3.5 text-right">
                                                <Link
                                                    href={route('jadwal.show', row.id)}
                                                    className="text-[#E5C185] hover:underline"
                                                >
                                                    Lihat â†’
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </AppLayout>
    );
}