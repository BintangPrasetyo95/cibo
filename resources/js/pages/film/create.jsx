import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kartu from '@/components/Kartu';

export default function Create({ judul }) {
    const { data, setData, post, processing, errors } = useForm({
        judul: '',
        genre: '',
        durasi_menit: '',
        usia_rating: 'SU',
        sinopsis: '',
        status_tayang: 'segera',
        poster_url: '',
    });

    function kirim(e) {
        e.preventDefault();
        post(route('film.store'));
    }

    const inputClass = (hasError) =>
        `w-full rounded-md px-4 py-2.5 text-sm text-[#F5F2EE] placeholder-stone-500 bg-[#14110F] transition-colors focus:outline-none focus:ring-1 ${
            hasError ? 'ring-1 ring-rose-500/70 focus:ring-rose-500' : 'focus:ring-[#E5C185]/40'
        }`;

    return (
        <AppLayout>
            <Head title={judul || 'Tambah Film'} />

            <div className="max-w-2xl mx-auto">
                <div className="mb-6">
                    <Link
                        href={route('film.index')}
                        className="inline-flex items-center px-4 py-2 rounded-md bg-[#2C2623] hover:bg-[#38302C] text-stone-200 text-xs font-medium transition-colors"
                    >
                        Kembali
                    </Link>
                </div>

                <Kartu judul={judul || 'Tambah Film Baru'}>
                    <form onSubmit={kirim} className="space-y-5">
                        <div>
                            <label htmlFor="judul" className="block text-xs font-medium text-zinc-400 mb-2">
                                Judul Film <span className="text-rose-400">*</span>
                            </label>
                            <input
                                id="judul"
                                type="text"
                                value={data.judul}
                                onChange={(e) => setData('judul', e.target.value)}
                                className={inputClass(errors.judul)}
                                placeholder="Contoh: Pengabdi Setan 3"
                            />
                            {errors.judul && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.judul}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="genre" className="block text-xs font-medium text-zinc-400 mb-2">
                                    Genre <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    id="genre"
                                    type="text"
                                    value={data.genre}
                                    onChange={(e) => setData('genre', e.target.value)}
                                    className={inputClass(errors.genre)}
                                    placeholder="Contoh: Horor, Drama"
                                />
                                {errors.genre && (
                                    <p className="text-rose-400 text-xs mt-1.5">{errors.genre}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="durasi_menit" className="block text-xs font-medium text-zinc-400 mb-2">
                                    Durasi (Menit) <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    id="durasi_menit"
                                    type="number"
                                    value={data.durasi_menit}
                                    onChange={(e) => setData('durasi_menit', e.target.value)}
                                    className={inputClass(errors.durasi_menit)}
                                    placeholder="120"
                                />
                                {errors.durasi_menit && (
                                    <p className="text-rose-400 text-xs mt-1.5">{errors.durasi_menit}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="usia_rating" className="block text-xs font-medium text-zinc-400 mb-2">
                                    Rating Usia <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    id="usia_rating"
                                    value={data.usia_rating}
                                    onChange={(e) => setData('usia_rating', e.target.value)}
                                    className={inputClass(errors.usia_rating)}
                                >
                                    <option value="SU">Semua Umur (SU)</option>
                                    <option value="13+">Remaja (13+)</option>
                                    <option value="17+">Dewasa (17+)</option>
                                    <option value="21+">Dewasa Khusus (21+)</option>
                                </select>
                                {errors.usia_rating && (
                                    <p className="text-rose-400 text-xs mt-1.5">{errors.usia_rating}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="status_tayang" className="block text-xs font-medium text-zinc-400 mb-2">
                                    Status Penayangan <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    id="status_tayang"
                                    value={data.status_tayang}
                                    onChange={(e) => setData('status_tayang', e.target.value)}
                                    className={inputClass(errors.status_tayang)}
                                >
                                    <option value="segera">Segera Tayang</option>
                                    <option value="tayang">Sedang Tayang</option>
                                    <option value="selesai">Selesai Tayang</option>
                                </select>
                                {errors.status_tayang && (
                                    <p className="text-rose-400 text-xs mt-1.5">{errors.status_tayang}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="poster_url" className="block text-xs font-medium text-zinc-400 mb-2">
                                URL Poster Film
                            </label>
                            <input
                                id="poster_url"
                                type="url"
                                value={data.poster_url}
                                onChange={(e) => setData('poster_url', e.target.value)}
                                className={inputClass(errors.poster_url)}
                                placeholder="https://contoh.com/poster.jpg"
                            />
                            {errors.poster_url && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.poster_url}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="sinopsis" className="block text-xs font-medium text-zinc-400 mb-2">
                                Sinopsis <span className="text-rose-400">*</span>
                            </label>
                            <textarea
                                id="sinopsis"
                                rows="4"
                                value={data.sinopsis}
                                onChange={(e) => setData('sinopsis', e.target.value)}
                                className={`${inputClass(errors.sinopsis)} resize-none`}
                                placeholder="Tuliskan ringkasan cerita film..."
                            />
                            {errors.sinopsis && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.sinopsis}</p>
                            )}
                        </div>

                        <div className="pt-4 flex items-center justify-end gap-3">
                            <Link
                                href={route('film.index')}
                                className="px-4 py-2.5 rounded-md bg-[#2C2623] hover:bg-[#38302C] text-xs font-medium text-stone-200 transition-colors"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className={`px-5 py-2.5 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                                    processing
                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                        : 'bg-[#E5C185] hover:bg-[#edd09e] text-[#221E1B]'
                                }`}
                            >
                                {processing ? 'Menyimpan…' : 'Simpan Film'}
                            </button>
                        </div>
                    </form>
                </Kartu>
            </div>
        </AppLayout>
    );
}
