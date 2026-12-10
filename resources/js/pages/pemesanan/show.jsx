import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

function formatTanggal(nilai) {
    if (!nilai) return '-';
    const d = new Date(String(nilai).slice(0, 10) + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return String(nilai).slice(0, 10);
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(d);
}

export default function Show({ pemesanan, judul, can }) {
    const [konfirmasi, setKonfirmasi] = useState(null);
    const [proses, setProses] = useState(false);

    const isBatal = pemesanan.status_bayar === 'batal';

    function eksekusiAksi() {
        const opsi = {
            onStart: () => setProses(true),
            onFinish: () => {
                setProses(false);
                setKonfirmasi(null);
            },
        };
        if (konfirmasi === 'batal') {
            router.put(route('pemesanan.update', pemesanan.id), {}, opsi);
        } else if (konfirmasi === 'hapus') {
            router.delete(route('pemesanan.destroy', pemesanan.id), opsi);
        }
    }

    return (
        <AppLayout>
            <Head title={judul || 'Bukti Pemesanan Tiket'} />

            <div className="max-w-xl mx-auto">
                {/* Bar Navigasi Atas (Disembunyikan saat cetak) */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6 print:hidden">
                    <Link
                        href={route('pemesanan.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                    >
                        <span>&larr;</span>
                        <span>Daftar Pemesanan</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="border border-stone-700 hover:border-[#E5C185] text-stone-200 hover:text-[#E5C185] text-xs font-medium px-3.5 py-1.5 transition-colors cursor-pointer"
                        >
                            Cetak Tiket
                        </button>
                        <Link
                            href={route('pemesanan.create')}
                            className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-3.5 py-1.5 transition-colors"
                        >
                            + Pesan Tiket Lagi
                        </Link>
                    </div>
                </div>

                {/* Kartu E-Ticket Bergaya Sobekan Tiket Bioskop */}
                <div className="bg-[#1C1815] border border-[#E5C185]/40 overflow-hidden">
                    {/* Header Tiket */}
                    <div className="bg-[#181412] px-6 sm:px-8 py-5 border-b border-stone-800 flex justify-between items-center gap-4">
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#E5C185] block">
                                CIBO CINEMA &bull; E-TICKET
                            </span>
                            <h1 className="text-xl sm:text-2xl font-bold text-[#F5F2EE] font-mono mt-1">
                                {pemesanan.kode_booking}
                            </h1>
                        </div>
                        <span
                            className={`px-3 py-1 text-[11px] uppercase tracking-wider font-bold ${
                                isBatal
                                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            }`}
                        >
                            {pemesanan.status_bayar}
                        </span>
                    </div>

                    {/* Bagian Atas: Film & Kursi Besar */}
                    <div className="px-6 sm:px-8 py-6 flex flex-wrap justify-between items-start gap-6">
                        <div className="flex-1 min-w-[220px] space-y-4">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Judul Film
                                </p>
                                <p className="text-2xl font-bold text-[#F5F2EE] leading-snug mt-0.5">
                                    {pemesanan.jadwal?.film?.judul || '-'}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                    <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                        Studio
                                    </p>
                                    <p className="text-sm font-semibold text-[#F5F2EE] mt-0.5">
                                        {pemesanan.jadwal?.nama_studio || '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                        Jam Tayang
                                    </p>
                                    <p className="text-sm font-semibold text-[#E5C185] mt-0.5">
                                        {String(pemesanan.jadwal?.jam_mulai || '').slice(0, 5)} WIB
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                        Tanggal Tayang
                                    </p>
                                    <p className="text-sm text-stone-200 mt-0.5">
                                        {formatTanggal(pemesanan.jadwal?.tanggal)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Kotak Nomor Kursi */}
                        <div className="bg-[#14110F] border border-[#E5C185]/45 px-5 py-4 text-center min-w-[104px]">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-stone-400 block">
                                Kursi
                            </span>
                            <span className="text-3xl font-bold text-[#E5C185] font-mono block mt-1">
                                {pemesanan.nomor_kursi}
                            </span>
                        </div>
                    </div>

                    {/* Garis Sobekan Tiket */}
                    <div className="relative flex items-center">
                        <span className="w-4 h-8 rounded-r-full bg-[#14110F] border-y border-r border-[#E5C185]/35 -ml-px shrink-0" />
                        <div className="flex-1 border-t border-dashed border-stone-700 mx-2" />
                        <span className="w-4 h-8 rounded-l-full bg-[#14110F] border-y border-l border-[#E5C185]/35 -mr-px shrink-0" />
                    </div>

                    {/* Bagian Bawah: Pemesan, Total & Keterangan */}
                    <div className="px-6 sm:px-8 py-6 space-y-5">
                        <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Nama Pemesan
                                </p>
                                <p className="text-sm font-semibold text-[#F5F2EE] mt-0.5">
                                    {pemesanan.nama_pemesan}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Total Pembayaran
                                </p>
                                <p className="text-lg font-bold text-[#E5C185] mt-0.5">
                                    {formatRupiah(pemesanan.total_bayar)}
                                </p>
                            </div>
                        </div>

                        <div className="bg-[#14110F] border border-stone-800/90 px-4 py-3 text-center">
                            <p className="font-mono text-xs tracking-[0.35em] text-stone-300">
                                {pemesanan.kode_booking}
                            </p>
                            <p className="text-[10px] text-stone-500 mt-1">
                                Tunjukkan bukti pemesanan ini kepada petugas pintu studio.
                            </p>
                        </div>

                        {/* Konfirmasi Aksi Inline */}
                        {konfirmasi && (
                            <div className="bg-[#14110F] border border-[#E5C185]/50 p-4 text-xs space-y-3 print:hidden">
                                <p className="text-stone-200">
                                    {konfirmasi === 'batal'
                                        ? 'Yakin ingin membatalkan tiket ini? Nomor kursi akan kembali tersedia di denah.'
                                        : 'Yakin ingin menghapus permanen riwayat pesanan batal ini?'}
                                </p>
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        disabled={proses}
                                        onClick={() => setKonfirmasi(null)}
                                        className="border border-stone-700 text-stone-300 px-3 py-1.5 cursor-pointer"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        disabled={proses}
                                        onClick={eksekusiAksi}
                                        className={`px-3.5 py-1.5 font-semibold cursor-pointer ${
                                            konfirmasi === 'batal'
                                                ? 'bg-amber-400 text-[#14110F]'
                                                : 'bg-rose-500 text-white'
                                        }`}
                                    >
                                        {proses ? 'Memproses...' : 'Konfirmasi'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(can?.batal || can?.hapus) && !konfirmasi && (
                            <div className="pt-3 border-t border-stone-800 flex justify-end gap-3 print:hidden">
                                {can?.batal && (
                                    <button
                                        type="button"
                                        onClick={() => setKonfirmasi('batal')}
                                        className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                    >
                                        Batalkan Pesanan
                                    </button>
                                )}
                                {can?.hapus && (
                                    <button
                                        type="button"
                                        onClick={() => setKonfirmasi('hapus')}
                                        className="border border-rose-500/40 hover:bg-rose-500/15 text-rose-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                    >
                                        Hapus Riwayat Batal
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}