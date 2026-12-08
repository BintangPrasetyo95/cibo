import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Index({ pemesanans, judul, filters = {} }) {
    const [cari, setCari] = useState(filters.cari || '');
    const statusAktif = filters.status || '';
    const adaFilter = Boolean(cari || statusAktif);

    function terapkanFilter(nextCari, nextStatus) {
        router.get(
            route('pemesanan.index'),
            {
                ...(nextCari ? { cari: nextCari } : {}),
                ...(nextStatus ? { status: nextStatus } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    }

    function handleCari(e) {
        e.preventDefault();
        terapkanFilter(cari, statusAktif);
    }

    function handleReset() {
        setCari('');
        terapkanFilter('', '');
    }

    function handleBatalkan(item) {
        router.put(route('pemesanan.update', item.id), {}, { preserveScroll: true });
    }

    function handleHapus(item) {
        router.delete(route('pemesanan.destroy', item.id), { preserveScroll: true });
    }

    return (
        <AppLayout>
            <Head title={judul || 'Daftar Pemesanan Tiket'} />

            <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        TRANSAKSI LOKET
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight">
                        Pemesanan tiket.
                    </h1>
                </div>

                <Link
                    href={route('pemesanan.create')}
                    className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors"
                >
                    <span>+</span>
                    <span>Pesan Tiket Baru</span>
                </Link>
            </div>

            {/* Filter Pencarian & Status */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-4 mb-8 flex flex-wrap items-center justify-between gap-3">
                <form onSubmit={handleCari} className="flex-1 min-w-[240px] flex gap-2">
                    <input
                        type="search"
                        value={cari}
                        onChange={(e) => {
                            setCari(e.target.value);
                            if (e.target.value === '') terapkanFilter('', statusAktif);
                        }}
                        placeholder="Cari kode booking, nama pemesan, atau kursi..."
                        className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                    />
                    <button
                        type="submit"
                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                    >
                        Cari
                    </button>
                </form>

                <div className="flex items-center gap-2">
                    {[
                        { label: 'Semua', value: '' },
                        { label: 'Lunas', value: 'lunas' },
                        { label: 'Batal', value: 'batal' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => terapkanFilter(cari, tab.value)}
                            className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                statusAktif === tab.value
                                    ? 'bg-[#E5C185] text-[#14110F] font-semibold'
                                    : 'bg-[#14110F] text-stone-400 hover:text-[#F5F2EE]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}

                    {adaFilter && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="px-3 py-2 text-xs text-[#E5C185] border border-[#E5C185]/40 hover:bg-[#E5C185]/10 cursor-pointer"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {pemesanans.data.length === 0 ? (
                <Kosong
                    pesan={
                        adaFilter
                            ? 'Tidak ada pemesanan yang cocok dengan pencarian.'
                            : 'Belum ada transaksi pemesanan tiket.'
                    }
                    aksi={
                        <Link
                            href={route('pemesanan.create')}
                            className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                        >
                            + Buat Pemesanan Pertama
                        </Link>
                    }
                />
            ) : (
                <div className="bg-[#1C1815] border border-stone-800/80 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Kode Booking</th>
                                <th className="p-4">Film & Studio</th>
                                <th className="p-4">Kursi</th>
                                <th className="p-4">Pemesan</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800/60 text-stone-200">
                            {pemesanans.data.map((item) => (
                                <tr key={item.id} className="hover:bg-stone-900/40">
                                    <td className="p-4 font-mono text-[#E5C185] font-semibold">
                                        {item.kode_booking}
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold text-[#F5F2EE]">
                                            {item.jadwal?.film?.judul || '-'}
                                        </div>
                                        <div className="text-[11px] text-stone-400">
                                            {item.jadwal?.nama_studio} â€¢{' '}
                                            {String(item.jadwal?.tanggal || '').slice(0, 10)}{' '}
                                            {String(item.jadwal?.jam_mulai || '').slice(0, 5)}
                                        </div>
                                    </td>
                                    <td className="p-4 font-bold text-[#F5F2EE]">
                                        {item.nomor_kursi}
                                    </td>
                                    <td className="p-4">{item.nama_pemesan}</td>
                                    <td className="p-4">{formatRupiah(item.total_bayar)}</td>
                                    <td className="p-4">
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
                                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                                        <Link
                                            href={route('pemesanan.show', item.id)}
                                            className="inline-block border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] px-2.5 py-1 transition-colors"
                                        >
                                            Tiket
                                        </Link>

                                        {item.can_batal && (
                                            <button
                                                type="button"
                                                onClick={() => handleBatalkan(item)}
                                                className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 px-2.5 py-1 transition-colors cursor-pointer"
                                            >
                                                Batalkan
                                            </button>
                                        )}

                                        {item.can_hapus && (
                                            <button
                                                type="button"
                                                onClick={() => handleHapus(item)}
                                                className="border border-red-500/40 hover:bg-red-500/15 text-red-400 px-2.5 py-1 transition-colors cursor-pointer"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {pemesanans.links && pemesanans.links.length > 3 && (
                <div className="mt-10 flex justify-center flex-wrap gap-2">
                    {pemesanans.links.map((link, idx) => (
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