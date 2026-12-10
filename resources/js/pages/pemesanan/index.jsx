import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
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
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.peran === 'admin';

    const [cari, setCari] = useState(filters.cari || '');
    const [konfirmasiAksi, setKonfirmasiAksi] = useState(null);
    const [sedangProses, setSedangProses] = useState(false);

    const statusAktif = filters.status || '';
    const adaFilter = Boolean(cari || statusAktif);

    const daftarItem = pemesanans?.data || [];
    const totalData = pemesanans?.total ?? daftarItem.length;
    const jumlahLunas = daftarItem.filter((i) => i.status_bayar !== 'batal').length;
    const jumlahBatal = daftarItem.filter((i) => i.status_bayar === 'batal').length;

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

    function jalankanAksiKonfirmasi() {
        if (!konfirmasiAksi) return;
        const { jenis, item } = konfirmasiAksi;
        const opsi = {
            preserveScroll: true,
            onStart: () => setSedangProses(true),
            onFinish: () => {
                setSedangProses(false);
                setKonfirmasiAksi(null);
            },
        };

        if (jenis === 'batal') {
            router.put(route('pemesanan.update', item.id), {}, opsi);
        } else if (jenis === 'hapus') {
            router.delete(route('pemesanan.destroy', item.id), opsi);
        }
    }

    return (
        <AppLayout>
            <Head title={judul || 'Daftar Pemesanan Tiket'} />

            <div className="flex flex-wrap justify-between items-end gap-6 mb-8">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        {isAdmin ? 'MANAJEMEN TRANSAKSI' : 'TERMINAL LOKET KASIR'}
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight">
                        {isAdmin ? 'Daftar pemesanan.' : 'Loket tiket.'}
                    </h1>
                    <p className="text-sm text-stone-400 mt-2">
                        {isAdmin
                            ? 'Pantau seluruh transaksi tiket studio, batalkan pesanan aktif, atau bersihkan riwayat batal.'
                            : 'Kelola transaksi loket, cek kode booking penonton, dan terbitkan tiket baru.'}
                    </p>
                </div>

                {isAdmin ? (
                    <Link
                        href={route('laporan.index')}
                        className="inline-flex items-center gap-2 border border-[#E5C185]/50 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-bold uppercase tracking-wider px-5 py-3 transition-colors"
                    >
                        <span>Lihat Laporan Studio</span>
                        <span>&rarr;</span>
                    </Link>
                ) : (
                    <Link
                        href={route('pemesanan.create')}
                        className="inline-flex items-center gap-2 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-5 py-3 transition-colors"
                    >
                        <span>+</span>
                        <span>Pesan Tiket Baru</span>
                    </Link>
                )}
            </div>

            {/* Ringkasan Cepat */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#1C1815] border border-stone-800/90 px-5 py-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-stone-500 block">
                        Total Transaksi
                    </span>
                    <span className="text-2xl font-bold text-[#F5F2EE] mt-1 block">
                        {totalData}
                    </span>
                </div>
                <div className="bg-[#1C1815] border border-stone-800/90 px-5 py-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-stone-500 block">
                        Tiket Aktif / Lunas (Halaman Ini)
                    </span>
                    <span className="text-2xl font-bold text-emerald-400 mt-1 block">
                        {jumlahLunas}
                    </span>
                </div>
                <div className="bg-[#1C1815] border border-stone-800/90 px-5 py-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-stone-500 block">
                        Dibatalkan (Halaman Ini)
                    </span>
                    <span className="text-2xl font-bold text-rose-400 mt-1 block">
                        {jumlahBatal}
                    </span>
                </div>
            </div>

            {/* Panel Konfirmasi Inline (Batal / Hapus) */}
            {konfirmasiAksi && (
                <div
                    role="alertdialog"
                    className="mb-6 bg-[#1C1815] border border-[#E5C185]/50 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                >
                    <div className="text-xs space-y-1">
                        <p className="font-bold text-[#E5C185] uppercase tracking-wider">
                            {konfirmasiAksi.jenis === 'batal'
                                ? 'Konfirmasi Pembatalan Tiket'
                                : 'Konfirmasi Hapus Riwayat Batal'}
                        </p>
                        <p className="text-stone-300">
                            {konfirmasiAksi.jenis === 'batal'
                                ? `Batalkan pesanan ${konfirmasiAksi.item.kode_booking} atas nama ${konfirmasiAksi.item.nama_pemesan} (Kursi ${konfirmasiAksi.item.nomor_kursi})? Kursi akan kembali tersedia.`
                                : `Hapus permanen riwayat batal ${konfirmasiAksi.item.kode_booking} atas nama ${konfirmasiAksi.item.nama_pemesan}?`}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={sedangProses}
                            onClick={() => setKonfirmasiAksi(null)}
                            className="border border-stone-700 text-stone-300 hover:text-[#F5F2EE] text-xs px-3.5 py-2 cursor-pointer"
                        >
                            Kembali
                        </button>
                        <button
                            type="button"
                            disabled={sedangProses}
                            onClick={jalankanAksiKonfirmasi}
                            className={`text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-50 ${
                                konfirmasiAksi.jenis === 'batal'
                                    ? 'bg-amber-400 hover:bg-amber-300 text-[#14110F]'
                                    : 'bg-rose-500 hover:bg-rose-400 text-white'
                            }`}
                        >
                            {sedangProses
                                ? 'Memproses...'
                                : konfirmasiAksi.jenis === 'batal'
                                  ? 'Ya, Batalkan'
                                  : 'Ya, Hapus'}
                        </button>
                    </div>
                </div>
            )}

            {/* Filter Pencarian & Status */}
            <div className="bg-[#1C1815] border border-stone-800/90 p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
                <form onSubmit={handleCari} className="flex-1 min-w-[240px] flex gap-2">
                    <input
                        type="search"
                        value={cari}
                        onChange={(e) => {
                            setCari(e.target.value);
                            if (e.target.value === '') terapkanFilter('', statusAktif);
                        }}
                        placeholder="Cari kode booking, nama pemesan, atau nomor kursi..."
                        className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                    />
                    <button
                        type="submit"
                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                    >
                        Cari
                    </button>
                </form>

                <div className="flex items-center gap-1.5">
                    {[
                        { label: 'Semua', value: '' },
                        { label: 'Lunas', value: 'lunas' },
                        { label: 'Batal', value: 'batal' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => terapkanFilter(cari, tab.value)}
                            className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                                statusAktif === tab.value
                                    ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185] font-semibold'
                                    : 'bg-[#14110F] text-stone-400 border-stone-800 hover:text-[#F5F2EE]'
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

            {daftarItem.length === 0 ? (
                <Kosong
                    pesan={
                        adaFilter
                            ? 'Tidak ada pemesanan yang cocok dengan pencarian.'
                            : 'Belum ada transaksi pemesanan tiket.'
                    }
                    aksi={
                        !isAdmin ? (
                            <Link
                                href={route('pemesanan.create')}
                                className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                            >
                                + Buat Pemesanan Pertama
                            </Link>
                        ) : null
                    }
                />
            ) : (
                <div className="bg-[#1C1815] border border-stone-800/90 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[#181412] border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="p-4">Kode Booking</th>
                                <th className="p-4">Film &amp; Studio</th>
                                <th className="p-4">Kursi</th>
                                <th className="p-4">Pemesan</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800/70 text-stone-200">
                            {daftarItem.map((item) => (
                                <tr key={item.id} className="hover:bg-[#14110F]/60 transition-colors">
                                    <td className="p-4">
                                        <span className="font-mono text-[#E5C185] font-semibold bg-[#14110F] border border-stone-800 px-2.5 py-1 inline-block">
                                            {item.kode_booking}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold text-[#F5F2EE] text-[13px]">
                                            {item.jadwal?.film?.judul || '-'}
                                        </div>
                                        <div className="text-[11px] text-stone-400 mt-0.5">
                                            {item.jadwal?.nama_studio} &bull;{' '}
                                            {String(item.jadwal?.tanggal || '').slice(0, 10)}{' '}
                                            {String(item.jadwal?.jam_mulai || '').slice(0, 5)} WIB
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="inline-flex items-center justify-center min-w-[40px] bg-stone-900 border border-[#E5C185]/35 text-[#F5F2EE] font-bold px-2 py-1">
                                            {item.nomor_kursi}
                                        </span>
                                    </td>
                                    <td className="p-4 font-medium text-[#F5F2EE]">
                                        {item.nama_pemesan}
                                    </td>
                                    <td className="p-4 font-semibold text-stone-200">
                                        {formatRupiah(item.total_bayar)}
                                    </td>
                                    <td className="p-4">
                                        <span
                                            className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold ${
                                                item.status_bayar === 'batal'
                                                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                                                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                                            }`}
                                        >
                                            {item.status_bayar}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                                        <Link
                                            href={route('pemesanan.show', item.id)}
                                            className="inline-block border border-stone-700 hover:border-[#E5C185] text-stone-200 hover:text-[#E5C185] px-3 py-1.5 transition-colors"
                                        >
                                            E-Ticket
                                        </Link>

                                        {item.can_batal && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setKonfirmasiAksi({ jenis: 'batal', item })
                                                }
                                                className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 px-3 py-1.5 transition-colors cursor-pointer"
                                            >
                                                Batalkan
                                            </button>
                                        )}

                                        {item.can_hapus && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setKonfirmasiAksi({ jenis: 'hapus', item })
                                                }
                                                className="border border-rose-500/40 hover:bg-rose-500/15 text-rose-400 px-3 py-1.5 transition-colors cursor-pointer"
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
                <div className="mt-8 flex justify-center flex-wrap gap-2">
                    {pemesanans.links.map((link, idx) => (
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