import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Show({ pemesanan, judul, can }) {
    return (
        <AppLayout>
            <Head title={judul || 'Bukti Pemesanan Tiket'} />

            <div className="max-w-xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <Link
                        href={route('pemesanan.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                    >
                        <span>â†</span>
                        <span>Daftar Pemesanan</span>
                    </Link>

                    <Link
                        href={route('pemesanan.create')}
                        className="text-xs text-[#E5C185] hover:underline"
                    >
                        + Pesan Tiket Lagi
                    </Link>
                </div>

                <div className="bg-[#1C1815] border border-[#E5C185]/35 p-6 sm:p-8 space-y-6">
                    <div className="flex justify-between items-start border-b border-stone-800 pb-5">
                        <div>
                            <span className="text-[11px] uppercase tracking-[0.25em] text-[#E5C185] block mb-1">
                                E-TICKET CIBO
                            </span>
                            <h1 className="text-2xl font-bold text-[#F5F2EE] font-mono">
                                {pemesanan.kode_booking}
                            </h1>
                        </div>
                        <span
                            className={`px-2.5 py-1 text-[11px] uppercase font-bold ${
                                pemesanan.status_bayar === 'batal'
                                    ? 'bg-red-500/15 text-red-400'
                                    : 'bg-emerald-500/15 text-emerald-400'
                            }`}
                        >
                            {pemesanan.status_bayar}
                        </span>
                    </div>

                    <div className="space-y-3 text-xs">
                        <div>
                            <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                Judul Film
                            </p>
                            <p className="text-lg font-bold text-[#F5F2EE]">
                                {pemesanan.jadwal?.film?.judul || '-'}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Studio & Kursi
                                </p>
                                <p className="text-sm font-bold text-[#E5C185]">
                                    {pemesanan.jadwal?.nama_studio} â€¢ Kursi {pemesanan.nomor_kursi}
                                </p>
                            </div>
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Waktu Tayang
                                </p>
                                <p className="text-sm font-semibold text-[#F5F2EE]">
                                    {String(pemesanan.jadwal?.tanggal || '').slice(0, 10)} â€¢{' '}
                                    {String(pemesanan.jadwal?.jam_mulai || '').slice(0, 5)} WIB
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-800/80">
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Nama Pemesan
                                </p>
                                <p className="text-sm text-[#F5F2EE]">{pemesanan.nama_pemesan}</p>
                            </div>
                            <div>
                                <p className="text-stone-500 uppercase tracking-wider text-[10px]">
                                    Total Pembayaran
                                </p>
                                <p className="text-sm font-bold text-[#F5F2EE]">
                                    {formatRupiah(pemesanan.total_bayar)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {(can?.batal || can?.hapus) && (
                        <div className="pt-4 border-t border-stone-800 flex justify-end gap-3">
                            {can?.batal && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.put(route('pemesanan.update', pemesanan.id))
                                    }
                                    className="border border-amber-500/40 hover:bg-amber-500/15 text-amber-300 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                >
                                    Batalkan Pesanan
                                </button>
                            )}
                            {can?.hapus && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(route('pemesanan.destroy', pemesanan.id))
                                    }
                                    className="border border-red-500/40 hover:bg-red-500/15 text-red-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                >
                                    Hapus Riwayat Batal
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}