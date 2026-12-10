import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const BARIS_KURSI = ['A', 'B', 'C', 'D'];
const KURSI_KIRI = [1, 2, 3, 4, 5];
const KURSI_KANAN = [6, 7, 8, 9, 10];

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
    const { auth } = usePage().props;
    const user = auth?.user || null;
    const izin = auth?.can || {};
    const isAdmin = user?.peran === 'admin';
    const isKasir = user?.peran === 'kasir';
    const bisaLihatTransaksi = Boolean(izin.kelolaPemesanan);

    const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);

    const setTerisi = new Set(kursiTerisi);
    const totalKursi = Number(jadwal.total_kursi ?? 40);
    const jumlahTerisi = kursiTerisi.length;
    const sisaKursi = Math.max(0, totalKursi - jumlahTerisi);
    const persenOkupansi = totalKursi > 0 ? Math.min(100, Math.round((jumlahTerisi / totalKursi) * 100)) : 0;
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

    function renderKursiPratinjau(kode) {
        const terisi = setTerisi.has(kode);
        return (
            <div
                key={kode}
                title={terisi ? `Kursi ${kode}: Terisi` : `Kursi ${kode}: Tersedia`}
                className={`h-9 rounded-t-lg rounded-b-sm flex flex-col items-center justify-center text-[11px] font-semibold border ${
                    terisi
                        ? 'bg-stone-900/90 text-stone-600 border-stone-800/80 line-through'
                        : 'bg-[#14110F] text-stone-300 border-stone-700/80'
                }`}
            >
                <span>{kode}</span>
                <span
                    className={`mt-0.5 h-0.5 w-3.5 rounded-full ${
                        terisi ? 'bg-stone-800' : 'bg-[#E5C185]/45'
                    }`}
                />
            </div>
        );
    }

    return (
        <AppLayout>
            <Head title={judul || 'Rincian Jadwal'} />

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <Link
                    href={route('jadwal.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                >
                    <span>&larr;</span>
                    <span>Kembali ke Daftar Jadwal</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    {isKasir && (
                        <Link
                            href={route('pemesanan.create', { jadwal_id: jadwal.id })}
                            className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-4 py-2 transition-colors"
                        >
                            <span>+</span>
                            <span>Pesan Kursi</span>
                        </Link>
                    )}

                    {!user && (
                        <Link
                            href={route('login')}
                            className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                        >
                            <span>Masuk untuk Pesan</span>
                        </Link>
                    )}

                    {can?.ubah && (
                        <Link
                            href={route('jadwal.edit', jadwal.id)}
                            className="inline-flex items-center gap-1.5 border border-stone-700 hover:border-[#E5C185] text-stone-200 hover:text-[#E5C185] text-xs font-semibold px-4 py-2 transition-colors"
                        >
                            Ubah Jadwal
                        </Link>
                    )}

                    {can?.hapus && !konfirmasiHapus && (
                        <button
                            type="button"
                            onClick={() => setKonfirmasiHapus(true)}
                            className="inline-flex items-center gap-1.5 border border-rose-500/40 hover:bg-rose-500/15 text-rose-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            Hapus Jadwal
                        </button>
                    )}
                </div>
            </div>

            {can?.hapus && konfirmasiHapus && (
                <div
                    role="alertdialog"
                    className="mb-8 border border-rose-500/40 bg-rose-500/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                >
                    <p className="text-xs text-rose-200">
                        Konfirmasi penghapusan: seluruh data jadwal tayang ini akan dihapus permanen.
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={() => setKonfirmasiHapus(false)}
                            className="border border-stone-700 text-stone-300 hover:text-white text-xs px-3.5 py-2 transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            disabled={menghapus}
                            onClick={handleHapus}
                            className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                        >
                            {menghapus ? 'Menghapus...' : 'Ya, Hapus Jadwal'}
                        </button>
                    </div>
                </div>
            )}

            {/* Ringkasan Jadwal & Film */}
            <div className="bg-[#1C1815] border border-stone-800/90 p-6 sm:p-8 mb-8">
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-block px-2.5 py-1 bg-[#E5C185]/15 border border-[#E5C185]/30 text-[#E5C185] text-[10px] font-bold uppercase tracking-[0.2em]">
                                {jadwal.nama_studio}
                            </span>
                            {jadwal.film?.usia_rating && (
                                <span className="inline-block px-2 py-1 bg-[#14110F] border border-stone-800 text-stone-300 text-[10px] font-bold uppercase tracking-wider">
                                    {jadwal.film.usia_rating}
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F2EE] tracking-tight">
                            {jadwal.film?.judul || 'Film Tidak Ditemukan'}
                        </h1>

                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-stone-400">
                            <span>{formatTanggal(jadwal.tanggal)}</span>
                            <span>&bull;</span>
                            <span className="text-[#E5C185] font-semibold">
                                {String(jadwal.jam_mulai || '').slice(0, 5)} WIB
                            </span>
                            {jadwal.film?.genre && (
                                <>
                                    <span>&bull;</span>
                                    <span>{jadwal.film.genre}</span>
                                </>
                            )}
                            {jadwal.film?.durasi_menit && (
                                <>
                                    <span>&bull;</span>
                                    <span>{jadwal.film.durasi_menit} menit</span>
                                </>
                            )}
                        </div>

                        {jadwal.film && (
                            <div className="pt-1">
                                <Link
                                    href={route('film.show', jadwal.film.id)}
                                    className="text-xs text-[#E5C185] hover:text-[#edd09e] font-medium inline-flex items-center gap-1"
                                >
                                    <span>Lihat rincian film</span>
                                    <span>&rarr;</span>
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:w-80 shrink-0 self-start">
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">
                                Harga Tiket
                            </p>
                            <p className="text-lg font-bold text-[#E5C185]">
                                {formatRupiah(jadwal.harga_tiket)}
                            </p>
                        </div>
                        <div className="bg-[#14110F] border border-stone-800 p-4">
                            <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">
                                Sisa Kursi
                            </p>
                            <p className="text-lg font-bold text-[#F5F2EE]">
                                {sisaKursi}{' '}
                                <span className="text-xs font-normal text-stone-500">
                                    / {totalKursi}
                                </span>
                            </p>
                        </div>
                        <div className="col-span-2 bg-[#14110F] border border-stone-800 px-4 py-3">
                            <div className="flex justify-between text-[11px] mb-1.5">
                                <span className="text-stone-400">Okupansi Studio</span>
                                <span className="text-[#E5C185] font-semibold">
                                    {persenOkupansi}% ({jumlahTerisi} terisi)
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-stone-800 overflow-hidden">
                                <div
                                    className="h-full bg-[#E5C185] transition-all"
                                    style={{ width: `${persenOkupansi}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pratinjau Denah Kursi Studio A1-D10 dengan Lorong Tengah */}
            <div className="bg-[#1C1815] border border-stone-800/90 p-6 sm:p-8 mb-8">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                    <div>
                        <h2 className="text-lg font-bold text-[#F5F2EE]">
                            Status Kursi Studio (A1&ndash;D10)
                        </h2>
                        <p className="text-xs text-stone-400 mt-0.5">
                            Pratinjau posisi kursi yang masih tersedia dan yang sudah dipesan.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-stone-400 bg-[#14110F] border border-stone-800 px-3 py-2">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-t bg-[#14110F] border border-stone-600 inline-block" />
                            Tersedia ({sisaKursi})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-t bg-stone-900 border border-stone-800 inline-block" />
                            Terisi ({jumlahTerisi})
                        </span>
                    </div>
                </div>

                <div className="w-full max-w-2xl mx-auto">
                    {/* Layar Bioskop Melengkung */}
                    <div className="mb-8 px-4 sm:px-8">
                        <div className="h-2 rounded-t-full bg-gradient-to-r from-transparent via-[#E5C185]/70 to-transparent" />
                        <div className="h-7 bg-gradient-to-b from-[#E5C185]/15 to-transparent flex items-center justify-center">
                            <span className="text-[10px] font-semibold tracking-[0.4em] uppercase text-[#E5C185]/80">
                                LAYAR BIOSKOP
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto pb-2">
                        <div className="min-w-[500px] space-y-2.5">
                            {BARIS_KURSI.map((baris) => (
                                <div key={baris} className="flex items-center gap-3">
                                    <span className="w-5 text-center text-[11px] font-bold text-stone-500 shrink-0">
                                        {baris}
                                    </span>

                                    <div className="flex-1 grid grid-cols-5 gap-2">
                                        {KURSI_KIRI.map((nomor) =>
                                            renderKursiPratinjau(`${baris}${nomor}`)
                                        )}
                                    </div>

                                    <div className="w-6 sm:w-8 shrink-0 flex justify-center">
                                        <span className="h-5 w-px bg-stone-800/80" />
                                    </div>

                                    <div className="flex-1 grid grid-cols-5 gap-2">
                                        {KURSI_KANAN.map((nomor) =>
                                            renderKursiPratinjau(`${baris}${nomor}`)
                                        )}
                                    </div>

                                    <span className="w-5 text-center text-[11px] font-bold text-stone-500 shrink-0">
                                        {baris}
                                    </span>
                                </div>
                            ))}

                            <div className="flex items-center gap-3 pt-2 text-[10px] text-stone-500 uppercase tracking-widest">
                                <span className="w-5 shrink-0" />
                                <span className="flex-1 text-center">Sisi Kiri (1&ndash;5)</span>
                                <span className="w-6 sm:w-8 shrink-0 text-center">Lorong</span>
                                <span className="flex-1 text-center">Sisi Kanan (6&ndash;10)</span>
                                <span className="w-5 shrink-0" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Riwayat Pemesanan: Hanya Tampil untuk Kasir & Admin; Tamu Melihat Info Loket */}
            {bisaLihatTransaksi ? (
                <div className="bg-[#1C1815] border border-stone-800/90 p-6 sm:p-8">
                    <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                        <div>
                            <h2 className="text-lg font-bold text-[#F5F2EE]">
                                Pemesanan Tercatat ({daftarPemesanan.length})
                            </h2>
                            <p className="text-xs text-stone-400">
                                Daftar tiket yang sudah diterbitkan untuk sesi tayang ini.
                            </p>
                        </div>
                        <Link
                            href={route('pemesanan.create', { jadwal_id: jadwal.id })}
                            className="border border-[#E5C185]/50 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-semibold px-3.5 py-2 transition-colors"
                        >
                            + Tambah Pemesanan Sesi Ini
                        </Link>
                    </div>

                    {daftarPemesanan.length === 0 ? (
                        <Kosong pesan="Belum ada pemesanan tiket pada jadwal tayang ini." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-[#181412] border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[11px]">
                                    <tr>
                                        <th className="p-3.5">Kode Booking</th>
                                        <th className="p-3.5">Kursi</th>
                                        <th className="p-3.5">Nama Pemesan</th>
                                        <th className="p-3.5">Total Bayar</th>
                                        <th className="p-3.5">Status</th>
                                        <th className="p-3.5 text-right">Bukti</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-800/70 text-stone-200">
                                    {daftarPemesanan.map((item) => (
                                        <tr key={item.id} className="hover:bg-[#14110F]/60">
                                            <td className="p-3.5 font-mono text-[#E5C185] font-semibold">
                                                {item.kode_booking}
                                            </td>
                                            <td className="p-3.5 font-bold text-[#F5F2EE]">
                                                {item.nomor_kursi}
                                            </td>
                                            <td className="p-3.5">{item.nama_pemesan}</td>
                                            <td className="p-3.5 font-medium">
                                                {formatRupiah(item.total_bayar)}
                                            </td>
                                            <td className="p-3.5">
                                                <span
                                                    className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold ${
                                                        item.status_bayar === 'batal'
                                                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                                                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                                                    }`}
                                                >
                                                    {item.status_bayar}
                                                </span>
                                            </td>
                                            <td className="p-3.5 text-right">
                                                <Link
                                                    href={route('pemesanan.show', item.id)}
                                                    className="inline-block border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] px-2.5 py-1 transition-colors"
                                                >
                                                    E-Ticket
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-[#1C1815] border border-stone-800/90 p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h2 className="text-base font-bold text-[#F5F2EE]">
                            Ingin memesan tiket untuk sesi ini?
                        </h2>
                        <p className="text-xs text-stone-400">
                            Saat ini masih tersedia <span className="text-[#E5C185] font-semibold">{sisaKursi} kursi</span>.
                            Pemesanan dilakukan melalui loket bioskop atau akun staf kasir.
                        </p>
                    </div>
                    <Link
                        href={route('login')}
                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-5 py-2.5 transition-colors"
                    >
                        Masuk ke Loket
                    </Link>
                </div>
            )}
        </AppLayout>
    );
}