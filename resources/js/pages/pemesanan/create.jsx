import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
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

function formatTanggalSingkat(nilai) {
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

export default function Create({
    jadwals = [],
    kursiTerisiPerJadwal = {},
    defaultJadwalId = '',
    judul,
}) {
    const initialJadwalId = defaultJadwalId
        ? String(defaultJadwalId)
        : jadwals[0]?.id
          ? String(jadwals[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        jadwal_id: initialJadwalId,
        nama_pemesan: '',
        nomor_kursi: '',
    });

    const jadwalTerpilih = jadwals.find((j) => String(j.id) === String(data.jadwal_id)) || null;
    const daftarTerisi = jadwalTerpilih ? kursiTerisiPerJadwal[jadwalTerpilih.id] || [] : [];
    const setTerisi = new Set(daftarTerisi);
    const totalKursi = Number(jadwalTerpilih?.total_kursi ?? 40);
    const sisaKursi = Math.max(0, totalKursi - daftarTerisi.length);

    function handleGantiJadwal(nextId) {
        setData((prev) => ({
            ...prev,
            jadwal_id: nextId,
            nomor_kursi: '',
        }));
    }

    function handlePilihKursi(kode) {
        if (setTerisi.has(kode)) return;
        setData('nomor_kursi', data.nomor_kursi === kode ? '' : kode);
    }

    function handleSubmit(e) {
        e.preventDefault();
        post(route('pemesanan.store'));
    }

    function renderTombolKursi(kode) {
        const terisi = setTerisi.has(kode);
        const dipilih = data.nomor_kursi === kode;

        return (
            <button
                key={kode}
                type="button"
                disabled={terisi}
                onClick={() => handlePilihKursi(kode)}
                title={terisi ? `Kursi ${kode} sudah terisi` : `Pilih kursi ${kode}`}
                className={`relative h-10 rounded-t-lg rounded-b-sm text-[11px] font-semibold border transition-all ${
                    terisi
                        ? 'bg-stone-900/90 text-stone-600 border-stone-800/80 cursor-not-allowed line-through'
                        : dipilih
                          ? 'bg-[#E5C185] text-[#14110F] border-[#edd09e] shadow-sm shadow-[#E5C185]/30 -translate-y-0.5 cursor-pointer'
                          : 'bg-[#14110F] text-stone-300 border-stone-700/80 hover:border-[#E5C185] hover:text-[#E5C185] cursor-pointer'
                }`}
            >
                {kode}
                <span
                    className={`block mx-auto mt-0.5 h-0.5 w-4 rounded-full ${
                        terisi
                            ? 'bg-stone-800'
                            : dipilih
                              ? 'bg-[#14110F]/40'
                              : 'bg-stone-700'
                    }`}
                />
            </button>
        );
    }

    return (
        <AppLayout>
            <Head title={judul || 'Pemesanan Tiket & Pilih Kursi'} />

            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                    <Link
                        href={route('pemesanan.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-3"
                    >
                        <span>&larr;</span>
                        <span>Kembali ke Daftar Pemesanan</span>
                    </Link>

                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-1.5">
                        LOKET TIKET BIOSKOP
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F2EE] tracking-tight">
                        Pemesanan Tiket &amp; Denah Kursi
                    </h1>
                </div>

                {jadwalTerpilih && (
                    <div className="flex items-center gap-3 bg-[#1C1815] border border-stone-800 px-4 py-2.5 text-xs">
                        <div>
                            <span className="text-[10px] uppercase tracking-wider text-stone-500 block">
                                Ketersediaan Studio
                            </span>
                            <span className="font-semibold text-[#F5F2EE]">
                                <span className="text-[#E5C185]">{sisaKursi}</span> tersisa dari{' '}
                                {totalKursi} kursi
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {jadwals.length === 0 ? (
                <Kosong
                    pesan="Belum ada jadwal tayang tersedia untuk pemesanan tiket."
                    aksi={
                        <Link
                            href={route('jadwal.index')}
                            className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                        >
                            Lihat Daftar Jadwal
                        </Link>
                    }
                />
            ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Kolom Kiri: Denah Kursi Studio A1-D10 dengan Lorong Tengah */}
                    <div className="lg:col-span-7 xl:col-span-8 bg-[#1C1815] border border-stone-800/90 p-5 sm:p-8">
                        <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                            <div>
                                <h2 className="text-lg font-bold text-[#F5F2EE]">
                                    Denah Studio {jadwalTerpilih?.nama_studio || ''}
                                </h2>
                                <p className="text-xs text-stone-400 mt-0.5">
                                    Pilih satu kursi yang masih tersedia (baris A dekat layar &ndash; baris D paling belakang).
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-400 bg-[#14110F] border border-stone-800 px-3 py-2">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 rounded-t bg-[#14110F] border border-stone-600 inline-block" />
                                    Tersedia ({sisaKursi})
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 rounded-t bg-[#E5C185] inline-block" />
                                    Dipilih
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 rounded-t bg-stone-900 border border-stone-800 inline-block" />
                                    Terisi ({daftarTerisi.length})
                                </span>
                            </div>
                        </div>

                        {/* Visual Layar Bioskop Melengkung */}
                        <div className="mb-8 px-4 sm:px-10">
                            <div className="h-2 rounded-t-full bg-gradient-to-r from-transparent via-[#E5C185]/70 to-transparent" />
                            <div className="h-7 bg-gradient-to-b from-[#E5C185]/15 to-transparent flex items-center justify-center">
                                <span className="text-[10px] font-semibold tracking-[0.4em] uppercase text-[#E5C185]/80">
                                    LAYAR BIOSKOP
                                </span>
                            </div>
                        </div>

                        {/* Matriks Kursi dengan Pemisah Lorong Tengah */}
                        <div className="overflow-x-auto pb-2">
                            <div className="min-w-[520px] space-y-3">
                                {BARIS_KURSI.map((baris) => (
                                    <div key={baris} className="flex items-center gap-3">
                                        <span className="w-5 text-center text-[11px] font-bold text-stone-500 shrink-0">
                                            {baris}
                                        </span>

                                        <div className="flex-1 grid grid-cols-5 gap-2">
                                            {KURSI_KIRI.map((nomor) =>
                                                renderTombolKursi(`${baris}${nomor}`)
                                            )}
                                        </div>

                                        {/* Lorong Tengah */}
                                        <div className="w-6 sm:w-9 shrink-0 flex justify-center">
                                            <span className="h-5 w-px bg-stone-800/80" />
                                        </div>

                                        <div className="flex-1 grid grid-cols-5 gap-2">
                                            {KURSI_KANAN.map((nomor) =>
                                                renderTombolKursi(`${baris}${nomor}`)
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
                                    <span className="w-6 sm:w-9 shrink-0 text-center">Lorong</span>
                                    <span className="flex-1 text-center">Sisi Kanan (6&ndash;10)</span>
                                    <span className="w-5 shrink-0" />
                                </div>
                            </div>
                        </div>

                        {errors.nomor_kursi && (
                            <p
                                role="alert"
                                className="mt-5 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5"
                            >
                                {errors.nomor_kursi}
                            </p>
                        )}
                    </div>

                    {/* Kolom Kanan: Panel Ringkasan Loket (Sticky) */}
                    <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 bg-[#1C1815] border border-stone-800/90 p-6 space-y-5">
                        <div className="border-b border-stone-800 pb-4">
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5C185]">
                                Ringkasan Loket
                            </span>
                            <h2 className="text-lg font-bold text-[#F5F2EE] mt-0.5 leading-snug">
                                {jadwalTerpilih?.film?.judul || 'Pilih Jadwal Tayang'}
                            </h2>
                            {jadwalTerpilih && (
                                <p className="text-xs text-stone-400 mt-1">
                                    {jadwalTerpilih.nama_studio} &bull;{' '}
                                    {formatTanggalSingkat(jadwalTerpilih.tanggal)} &bull;{' '}
                                    {String(jadwalTerpilih.jam_mulai || '').slice(0, 5)} WIB
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="jadwal_id"
                                className="block text-[11px] font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Jadwal Tayang
                            </label>
                            <select
                                id="jadwal_id"
                                value={data.jadwal_id}
                                onChange={(e) => handleGantiJadwal(e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            >
                                {jadwals.map((j) => (
                                    <option key={j.id} value={j.id}>
                                        {j.film?.judul} &mdash; {j.nama_studio} (
                                        {String(j.tanggal || '').slice(0, 10)}{' '}
                                        {String(j.jam_mulai || '').slice(0, 5)})
                                    </option>
                                ))}
                            </select>
                            {errors.jadwal_id && (
                                <p className="mt-1.5 text-xs text-rose-400">{errors.jadwal_id}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="nama_pemesan"
                                className="block text-[11px] font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Nama Pemesan
                            </label>
                            <input
                                id="nama_pemesan"
                                type="text"
                                value={data.nama_pemesan}
                                onChange={(e) => setData('nama_pemesan', e.target.value)}
                                placeholder="Masukkan nama penonton..."
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-500 text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.nama_pemesan && (
                                <p className="mt-1.5 text-xs text-rose-400">{errors.nama_pemesan}</p>
                            )}
                        </div>

                        {/* Kotak Rincian Harga & Kursi */}
                        <div className="bg-[#14110F] border border-stone-800 p-4 space-y-2.5 text-xs">
                            <div className="flex items-center justify-between text-stone-400">
                                <span>Studio</span>
                                <span className="text-[#F5F2EE] font-medium">
                                    {jadwalTerpilih?.nama_studio || '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-stone-400">
                                <span>Kursi Dipilih</span>
                                {data.nomor_kursi ? (
                                    <span className="bg-[#E5C185] text-[#14110F] font-bold px-2.5 py-0.5 text-xs">
                                        {data.nomor_kursi}
                                    </span>
                                ) : (
                                    <span className="text-stone-500 italic">Belum dipilih</span>
                                )}
                            </div>
                            <div className="flex items-center justify-between text-stone-400 pt-3 border-t border-stone-800">
                                <span className="uppercase tracking-wider text-[11px]">Total Bayar</span>
                                <span className="text-lg font-bold text-[#E5C185]">
                                    {formatRupiah(jadwalTerpilih?.harga_tiket)}
                                </span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-bold uppercase tracking-[0.16em] py-3.5 transition-colors cursor-pointer"
                        >
                            {processing ? 'Memproses Tiket...' : 'Konfirmasi & Cetak Tiket'}
                        </button>
                    </div>
                </form>
            )}
        </AppLayout>
    );
}