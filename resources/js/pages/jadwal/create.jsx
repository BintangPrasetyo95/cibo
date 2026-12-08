import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const PILIHAN_STUDIO = ['Studio 1', 'Studio 2', 'Studio Premiere'];

export default function Create({ films = [], defaultFilmId = '', judul }) {
    const initialFilmId = defaultFilmId
        ? String(defaultFilmId)
        : films[0]?.id
          ? String(films[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        film_id: initialFilmId,
        nama_studio: 'Studio 1',
        tanggal: '',
        jam_mulai: '19:30',
        harga_tiket: '50000',
        total_kursi: '40',
    });

    const adaGalat = Object.keys(errors).length > 0;

    function handleSubmit(e) {
        e.preventDefault();
        post(route('jadwal.store'));
    }

    return (
        <AppLayout>
            <Head title={judul || 'Tambah Jadwal Tayang'} />

            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <Link
                        href={route('jadwal.index')}
                        className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-4"
                    >
                        <span>â†</span>
                        <span>Kembali ke Jadwal Tayang</span>
                    </Link>

                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                        MANAJEMEN JADWAL
                    </span>
                    <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight">
                        Tambah Jadwal Tayang
                    </h1>
                </div>

                {films.length === 0 ? (
                    <Kosong
                        pesan="Belum ada film di katalog. Tambahkan film terlebih dahulu sebelum membuat jadwal."
                        aksi={
                            <Link
                                href={route('film.create')}
                                className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                            >
                                + Tambah Film Baru
                            </Link>
                        }
                    />
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 space-y-6"
                    >
                        {adaGalat && (
                            <div
                                role="alert"
                                className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                            >
                                Periksa kembali isian formulir di bawah ini sebelum menyimpan.
                            </div>
                        )}

                        {/* Pilihan Film */}
                        <div>
                            <label
                                htmlFor="film_id"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Film yang Ditayangkan
                            </label>
                            <select
                                id="film_id"
                                value={data.film_id}
                                onChange={(e) => setData('film_id', e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            >
                                <option value="">-- Pilih Film --</option>
                                {films.map((film) => (
                                    <option key={film.id} value={film.id}>
                                        {film.judul} ({film.status_tayang})
                                    </option>
                                ))}
                            </select>
                            {errors.film_id && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.film_id}</p>
                            )}
                        </div>

                        {/* Nama Studio */}
                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                                <label
                                    htmlFor="nama_studio"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
                                >
                                    Nama Studio
                                </label>
                                <div className="flex items-center gap-1.5">
                                    {PILIHAN_STUDIO.map((studio) => (
                                        <button
                                            key={studio}
                                            type="button"
                                            onClick={() => setData('nama_studio', studio)}
                                            className={`px-2 py-0.5 text-[11px] border transition-colors cursor-pointer ${
                                                data.nama_studio === studio
                                                    ? 'border-[#E5C185] text-[#E5C185] bg-[#E5C185]/10'
                                                    : 'border-stone-800 text-stone-400 hover:text-stone-200'
                                            }`}
                                        >
                                            {studio}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <input
                                id="nama_studio"
                                type="text"
                                value={data.nama_studio}
                                onChange={(e) => setData('nama_studio', e.target.value)}
                                placeholder="Contoh: Studio 1 atau Studio Premiere"
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-600 text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.nama_studio && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.nama_studio}</p>
                            )}
                        </div>

                        {/* Tanggal & Jam Mulai */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label
                                    htmlFor="tanggal"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Tanggal Tayang
                                </label>
                                <input
                                    id="tanggal"
                                    type="date"
                                    value={data.tanggal}
                                    onChange={(e) => setData('tanggal', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.tanggal && (
                                    <p className="mt-1.5 text-xs text-red-400">{errors.tanggal}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="jam_mulai"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Jam Mulai (WIB)
                                </label>
                                <input
                                    id="jam_mulai"
                                    type="time"
                                    value={data.jam_mulai}
                                    onChange={(e) => setData('jam_mulai', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.jam_mulai && (
                                    <p className="mt-1.5 text-xs text-red-400">{errors.jam_mulai}</p>
                                )}
                            </div>
                        </div>

                        {/* Harga Tiket & Kapasitas Kursi */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label
                                    htmlFor="harga_tiket"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Harga Tiket (Rp)
                                </label>
                                <input
                                    id="harga_tiket"
                                    type="number"
                                    min="10000"
                                    step="1000"
                                    value={data.harga_tiket}
                                    onChange={(e) => setData('harga_tiket', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.harga_tiket && (
                                    <p className="mt-1.5 text-xs text-red-400">
                                        {errors.harga_tiket}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="total_kursi"
                                    className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                                >
                                    Kapasitas Kursi
                                </label>
                                <input
                                    id="total_kursi"
                                    type="number"
                                    min="10"
                                    max="200"
                                    value={data.total_kursi}
                                    onChange={(e) => setData('total_kursi', e.target.value)}
                                    className="w-full bg-[#14110F] text-[#F5F2EE] text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                                />
                                {errors.total_kursi && (
                                    <p className="mt-1.5 text-xs text-red-400">
                                        {errors.total_kursi}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-stone-800">
                            <Link
                                href={route('jadwal.index')}
                                className="px-4 py-2.5 text-xs text-stone-400 hover:text-[#F5F2EE] transition-colors"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                            >
                                {processing ? 'Menyimpan jadwal...' : 'Simpan Jadwal'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}