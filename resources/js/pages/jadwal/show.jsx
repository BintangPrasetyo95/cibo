import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const BARIS_KURSI = ['A', 'B', 'C', 'D'];
const NOMOR_KURSI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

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
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(tanggal);
}

export default function Show({ jadwal, kursiTerisi = [], judul, can }) {
    const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);

    const setTerisi = new Set(kursiTerisi);
    const totalKursi = Number(jadwal.total_kursi ?? 40);
    const sisaKursi = Math.max(0, totalKursi - kursiTerisi.length);
    const daftarPemesanan = jadwal.pemesanans || [];

    function handleHapus() {
        router.delete(route('jadwal.destroy', jadwal.id), {
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setKonfirmasiHapus(false);
            },
        });
    }

    return (
        <AppLayout>
            <Head title={judul || 'Rincian Jadwal'} />

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <Link
                    href={route('jadwal.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                >
                    <span>â†</span>
                    <span>Kembali ke Daftar Jadwal</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={route('pemesanan.create', { jadwal_id: jadwal.id })}
                        className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                    >
                        + Pesan Kursi
                    </Link>
                    {can?.ubah && (
                        <Link
                            href={route('jadwal.edit', jadwal.id)}
                            className="inline-flex items-center gap-1.5 border border-[#E5C185]/60 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                        >
                            Ubah Jadwal
                        </Link>
                    )}

                    {can?.hapus && !konfirmasiHapus && (
                        <button
                            type="button"
                            onClick={() => setKonfirmasiHapus(true)}
                            className="inline-flex items-center gap-1.5 border border-red-500/40 hover:bg-red-500/15 text-red-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            Hapus Jadwal
                        </button>
                    )}
                </div>
            </div>

            {can?.hapus && konfirmasiHapus && (
                <div className="mb-8 border border-red-500/35 bg-red-500/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-red-200">
                        Konfirmasi penghapusan: seluruh data jadwal tayang ini akan dihapus permanen.
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={handleHapus}
                            className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            {menghapus ? 'Menghapus...' : 'Ya, Hapus Jadwal'}
                        </button>
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={() => setKonfirmasiHapus(false)}
                            className="border border-stone-700 text-stone-300 hover:text-white text-xs px-3.5 py-2 transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            )}

            {/* Ringkasan Jadwal & Film */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 mb-8">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                        <span className="inline-block px-2.5 py-1 bg-[#E5C185]/15 text-[#E5C185] text-[11px] font-bold uppercase tracking-widest">
                            {jadwal.nama_studio}
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F2EE] tracking-tight">
                            {jadwal.film?.judul || 'Film Tidak Ditemukan'}
                        </h1>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
                            <span>{formatTanggal(jadwal.tanggal)}</span>
                            <span>â€¢</span>
                            <span className="text-[#F5F2EE] font-semibold">
                                {String(jadwal.jam_mulai || '').slice(0, 5)} WIB
                            </span>
                            {jadwal.film?.genre && (
                                <>
                                    <span>â€¢</span>
                                    <span>{jadwal.film.genre}</span>
                                </>
                            )}
                            {jadwal.film?.durasi_menit && (
                                <>
                                    <span>â€¢</span>
                                    <span>{jadwal.film.durasi_menit} menit</span>
                                </>
                            )}
                        </div>
                        {jadwal.film && (
                            <div className="pt-1">
                                <Link
                                    href={route('film.show', jadwal.film.id)}
                                    className="text-xs text-[#E5C185] hover:underline"
                                >
                                    Lihat rincian film â†’
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:w-72 shrink-0">
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 mb-1">
                                Harga Tiket
                            </p>
                            <p className="text-lg font-bold text-[#E5C185]">
                                {formatRupiah(jadwal.harga_tiket)}
                            </p>
                        </div>
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 mb-1">
                                Sisa Kursi
                            </p>
                            <p className="text-lg font-bold text-[#F5F2EE]">
                                {sisaKursi}{' '}
                                <span className="text-xs font-normal text-stone-500">
                                    / {totalKursi}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pratinjau Denah Kursi Studio A1-D10 */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 mb-8">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-[#F5F2EE]">
                            Status Kursi Studio (A1â€“D10)
                        </h2>
                        <p className="text-xs text-stone-400">
                            Menampilkan kursi yang sudah terisi dan kursi yang masih tersedia.
                        </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-stone-400">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 bg-[#14110F] border border-stone-700 inline-block" />
                            Tersedia
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 bg-[#E5C185] inline-block" />
                            Terisi ({kursiTerisi.length})
                        </span>
                    </div>
                </div>

                <div className="w-full max-w-2xl mx-auto">
                    <div className="text-center text-[11px] tracking-[0.35em] uppercase text-stone-500 border-t-2 border-[#E5C185]/40 pt-2 mb-6">
                        LAYAR BIOSKOP
                    </div>

                    <div className="space-y-2.5 overflow-x-auto pb-2">
                        {BARIS_KURSI.map((baris) => (
                            <div key={baris} className="grid grid-cols-10 gap-2 min-w-[420px]">
                                {NOMOR_KURSI.map((nomor) => {
                                    const kode = `${baris}${nomor}`;
                                    const terisi = setTerisi.has(kode);
                                    return (
                                        <div
                                            key={kode}
                                            className={`py-2 text-center text-[11px] font-semibold border ${
                                                terisi
                                                    ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185]'
                                                    : 'bg-[#14110F] text-stone-400 border-stone-800'
                                            }`}
                                        >
                                            {kode}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Riwayat Pemesanan pada Jadwal Ini */}
            <div className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#F5F2EE] mb-4">
                    Pemesanan Tercatat ({daftarPemesanan.length})
                </h2>

                {daftarPemesanan.length === 0 ? (
                    <Kosong pesan="Belum ada pemesanan tiket pada jadwal tayang ini." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
                                <tr>
                                    <th className="py-3 pr-4">Kode Booking</th>
                                    <th className="py-3 pr-4">Kursi</th>
                                    <th className="py-3 pr-4">Nama Pemesan</th>
                                    <th className="py-3 pr-4">Total Bayar</th>
                                    <th className="py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60 text-stone-200">
                                {daftarPemesanan.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3 pr-4 font-mono text-[#E5C185]">
                                            {item.kode_booking}
                                        </td>
                                        <td className="py-3 pr-4 font-semibold">
                                            {item.nomor_kursi}
                                        </td>
                                        <td className="py-3 pr-4">{item.nama_pemesan}</td>
                                        <td className="py-3 pr-4">
                                            {formatRupiah(item.total_bayar)}
                                        </td>
                                        <td className="py-3">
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