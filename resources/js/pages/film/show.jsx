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

function formatTanggal(nilai) {
    if (!nilai) return '-';
    const d = new Date(String(nilai).slice(0, 10) + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return String(nilai).slice(0, 10);
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(d);
}

export default function Show({ film, can }) {
    const { auth } = usePage().props;
    const user = auth?.user || null;
    const isAdmin = user?.peran === 'admin';
    const isKasir = user?.peran === 'kasir';

    const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);

    const status = film.status_tayang?.toLowerCase() || '';
    const statusColor =
        status === 'tayang'
            ? 'bg-[#E5C185]/15 text-[#E5C185] border-[#E5C185]/35'
            : status === 'segera'
              ? 'bg-stone-800/80 text-stone-200 border-stone-700'
              : 'bg-stone-900 text-stone-500 border-stone-800';

    const daftarJadwal = film.jadwals || [];

    function handleHapusFilm() {
        router.delete(route('film.destroy', film.id), {
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setKonfirmasiHapus(false);
            },
        });
    }

    return (
        <AppLayout>
            <Head title={film.judul} />

            <div className="w-full">
                {/* Baris Navigasi & Aksi Admin */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                    <Link
                        href={route('film.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors"
                    >
                        <span>&larr;</span>
                        <span>Kembali ke Katalog Film</span>
                    </Link>

                    {(can?.ubah || can?.hapus) && (
                        <div className="flex flex-wrap items-center gap-2">
                            {can?.ubah && (
                                <Link
                                    href={route('film.edit', film.id)}
                                    className="border border-stone-700 hover:border-[#E5C185] text-stone-200 hover:text-[#E5C185] text-xs font-semibold px-4 py-2 transition-colors"
                                >
                                    Ubah Film
                                </Link>
                            )}
                            {can?.hapus && !konfirmasiHapus && (
                                <button
                                    type="button"
                                    onClick={() => setKonfirmasiHapus(true)}
                                    className="border border-rose-500/40 hover:bg-rose-500/15 text-rose-400 text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                                >
                                    Hapus Film
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Konfirmasi Hapus Film (Inline) */}
                {can?.hapus && konfirmasiHapus && (
                    <div
                        role="alertdialog"
                        className="mb-8 border border-rose-500/40 bg-rose-500/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                        <p className="text-xs text-rose-200">
                            Yakin ingin menghapus film <strong>{film.judul}</strong>? Seluruh jadwal terkait dapat ikut terpengaruh.
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={menghapus}
                                onClick={() => setKonfirmasiHapus(false)}
                                className="border border-stone-700 text-stone-300 hover:text-white text-xs px-3.5 py-2 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={menghapus}
                                onClick={handleHapusFilm}
                                className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                                {menghapus ? 'Menghapus...' : 'Ya, Hapus Film'}
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
                    {/* Kolom Kiri: Poster Sticky */}
                    <div className="w-full lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-24">
                        <div className="relative overflow-hidden bg-[#1C1815] border border-stone-800/90 aspect-[2/3]">
                            {film.poster_url ? (
                                <img
                                    src={film.poster_url}
                                    alt={film.judul}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-[#2B241F] via-[#1C1815] to-[#14110F] flex items-center justify-center">
                                    <span className="text-8xl font-bold text-[#F5F2EE]/[0.06] select-none">
                                        {film.judul?.charAt(0)?.toUpperCase() || 'C'}
                                    </span>
                                </div>
                            )}

                            <div className="absolute top-4 right-4">
                                <span
                                    className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] border backdrop-blur-sm ${statusColor}`}
                                >
                                    {film.status_tayang}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Rincian Film & Daftar Jadwal Tayang */}
                    <div className="flex-1 min-w-0 space-y-8 w-full">
                        <div className="bg-[#1C1815] border border-stone-800/90 p-6 sm:p-8 space-y-5">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider">
                                {film.usia_rating && (
                                    <span className="px-2.5 py-0.5 bg-[#14110F] border border-[#E5C185]/35 text-[#E5C185] font-bold">
                                        {film.usia_rating}
                                    </span>
                                )}
                                {film.genre && (
                                    <span className="px-2.5 py-0.5 bg-[#14110F] border border-stone-800 text-stone-300">
                                        {film.genre}
                                    </span>
                                )}
                                {film.durasi_menit && (
                                    <span className="px-2.5 py-0.5 bg-[#14110F] border border-stone-800 text-stone-300">
                                        {film.durasi_menit} Menit
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-bold text-[#F5F2EE] tracking-tight leading-tight">
                                {film.judul}
                            </h1>

                            <div className="pt-2 border-t border-stone-800/80">
                                <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C185] mb-2">
                                    Sinopsis
                                </h2>
                                <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-line">
                                    {film.sinopsis}
                                </p>
                            </div>
                        </div>

                        {/* Daftar Jadwal Tayang Film Ini */}
                        <div className="bg-[#1C1815] border border-stone-800/90 p-6 sm:p-8">
                            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5C185] block">
                                        SESI TAYANG TERSEDIA
                                    </span>
                                    <h2 className="text-2xl font-bold text-[#F5F2EE] mt-0.5">
                                        Jadwal Tayang ({daftarJadwal.length})
                                    </h2>
                                </div>

                                {isAdmin && (
                                    <Link
                                        href={route('jadwal.create')}
                                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold uppercase tracking-wider px-4 py-2 transition-colors"
                                    >
                                        + Tambah Jadwal
                                    </Link>
                                )}
                            </div>

                            {daftarJadwal.length === 0 ? (
                                <Kosong
                                    pesan="Belum ada jadwal tayang untuk film ini."
                                    aksi={
                                        isAdmin ? (
                                            <Link
                                                href={route('jadwal.create')}
                                                className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                                            >
                                                + Buat Jadwal Pertama
                                            </Link>
                                        ) : null
                                    }
                                />
                            ) : (
                                <div className="space-y-3">
                                    {daftarJadwal.map((j) => (
                                        <div
                                            key={j.id}
                                            className="bg-[#14110F] border border-stone-800 hover:border-[#E5C185]/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                                        >
                                            <div className="space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider">
                                                    <span className="px-2 py-0.5 bg-[#E5C185]/15 text-[#E5C185] font-semibold">
                                                        {j.nama_studio}
                                                    </span>
                                                    <span className="text-stone-400">
                                                        {formatTanggal(j.tanggal)}
                                                    </span>
                                                    <span className="text-stone-600">&bull;</span>
                                                    <span className="text-[#F5F2EE] font-bold">
                                                        {String(j.jam_mulai || '').slice(0, 5)} WIB
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400">
                                                    <span>
                                                        Harga:{' '}
                                                        <strong className="text-[#E5C185] font-semibold">
                                                            {formatRupiah(j.harga_tiket)}
                                                        </strong>
                                                    </span>
                                                    <span>
                                                        Kapasitas:{' '}
                                                        <strong className="text-stone-200">
                                                            {j.total_kursi ?? 40} kursi
                                                        </strong>
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Aksi Sesuai Peran: Pengunjung vs Kasir vs Admin */}
                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                {isKasir && (
                                                    <>
                                                        <Link
                                                            href={route('pemesanan.create', {
                                                                jadwal_id: j.id,
                                                            })}
                                                            className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-bold px-4 py-2 transition-colors"
                                                        >
                                                            Pesan Kursi
                                                        </Link>
                                                        <Link
                                                            href={route('jadwal.show', j.id)}
                                                            className="border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-xs font-medium px-3.5 py-2 transition-colors"
                                                        >
                                                            Detail Kursi
                                                        </Link>
                                                    </>
                                                )}

                                                {isAdmin && (
                                                    <>
                                                        <Link
                                                            href={route('jadwal.show', j.id)}
                                                            className="border border-[#E5C185]/50 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-xs font-semibold px-3.5 py-2 transition-colors"
                                                        >
                                                            Pantau Kursi
                                                        </Link>
                                                        <Link
                                                            href={route('jadwal.edit', j.id)}
                                                            className="border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-xs font-medium px-3.5 py-2 transition-colors"
                                                        >
                                                            Ubah
                                                        </Link>
                                                    </>
                                                )}

                                                {!user && (
                                                    <>
                                                        <Link
                                                            href={route('jadwal.show', j.id)}
                                                            className="border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-xs font-medium px-3.5 py-2 transition-colors"
                                                        >
                                                            Lihat Kursi
                                                        </Link>
                                                        <Link
                                                            href={route('login')}
                                                            className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2 transition-colors"
                                                        >
                                                            Masuk untuk Pesan
                                                        </Link>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!user && daftarJadwal.length > 0 && (
                                <p className="mt-5 pt-4 border-t border-stone-800/80 text-xs text-stone-400">
                                    Pemesanan kursi dilayani setelah masuk ke sistem loket.{' '}
                                    <Link
                                        href={route('login')}
                                        className="text-[#E5C185] hover:underline font-medium"
                                    >
                                        Masuk sekarang &rarr;
                                    </Link>
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}