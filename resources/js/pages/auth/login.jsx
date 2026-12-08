import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kartu from '@/components/Kartu';

export default function Login({ judul }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function kirim(e) {
        e.preventDefault();
        post(route('login'));
    }

    const inputClass = (hasError) =>
        `w-full rounded-md px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 bg-[#09090B] transition-colors focus:outline-none focus:ring-1 ${
            hasError ? 'ring-1 ring-rose-500/70 focus:ring-rose-500' : 'focus:ring-white/25'
        }`;

    return (
        <AppLayout>
            <Head title={judul || 'Masuk'} />

            <div className="max-w-md mx-auto my-10">
                <div className="mb-10">
                    <h1 className="text-2xl font-bold text-white tracking-tight">Masuk</h1>
                    <p className="text-sm text-stone-400 mt-1.5">Masuk untuk pilih jadwal dan pesan tiketmu.</p>
                </div>

                <Kartu>
                    <form onSubmit={kirim} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-zinc-400 mb-2">
                                Alamat Email <span className="text-rose-400">*</span>
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className={inputClass(errors.email)}
                                placeholder="nama@domain.com"
                                autoFocus
                            />
                            {errors.email && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-zinc-400 mb-2">
                                Kata Sandi <span className="text-rose-400">*</span>
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className={inputClass(errors.password)}
                                placeholder="••••••••"
                            />
                            {errors.password && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between text-xs">
                            <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="rounded bg-[#09090B] border-zinc-700 text-white focus:ring-white/25"
                                />
                                <span>Ingat saya</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className={`w-full py-2.5 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                                processing
                                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                    : 'bg-white hover:bg-zinc-200 text-zinc-950'
                            }`}
                        >
                            {processing ? 'Sedang Masuk…' : 'Masuk'}
                        </button>

                        <div className="text-center pt-4 text-xs text-zinc-500">
                            Belum memiliki akun?{' '}
                            <Link href={route('register')} className="text-white hover:text-zinc-300 font-medium">
                                Daftar
                            </Link>
                        </div>
                    </form>
                </Kartu>

                <div className="mt-8 text-xs text-zinc-600 space-y-1 px-1">
                    <p className="text-zinc-500 font-medium">Akun Contoh (Seeder):</p>
                    <p>Admin: admin@cibo.test &middot; Sandi: password</p>
                    <p>Kasir: kasir@cibo.test &middot; Sandi: password</p>
                </div>
            </div>
        </AppLayout>
    );
}
