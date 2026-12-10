import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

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
        `w-full px-3.5 py-2.5 text-sm text-[#F5F2EE] placeholder-stone-500 bg-[#14110F] border transition-colors focus:outline-none ${
            hasError
                ? 'border-rose-500/80 focus:border-rose-400'
                : 'border-stone-800 focus:border-[#E5C185]'
        }`;

    return (
        <AppLayout>
            <Head title={judul || 'Masuk'} />

            <div className="max-w-md mx-auto my-6 sm:my-10">
                <div className="mb-8">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5C185]">
                        Akses Sistem CIBO
                    </span>
                    <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight mt-1">
                        Masuk ke Loket
                    </h1>
                    <p className="text-sm text-stone-400 mt-1.5">
                        Masuk menggunakan akun staf untuk mengelola jadwal, pemesanan kursi, atau laporan.
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800 p-6 sm:p-8">
                    <form onSubmit={kirim} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-stone-300 mb-2">
                                Alamat Email <span className="text-[#E5C185]">*</span>
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className={inputClass(errors.email)}
                                placeholder="nama@cibo.test"
                                autoFocus
                            />
                            {errors.email && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-stone-300 mb-2">
                                Kata Sandi <span className="text-[#E5C185]">*</span>
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className={inputClass(errors.password)}
                                placeholder="Masukkan kata sandi"
                            />
                            {errors.password && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1">
                            <label className="flex items-center gap-2 text-stone-400 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="bg-[#14110F] border-stone-700 text-[#E5C185] focus:ring-[#E5C185]/30"
                                />
                                <span>Ingat sesi saya</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className={`w-full py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                                processing
                                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    : 'bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F]'
                            }`}
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>

                        <div className="text-center pt-4 border-t border-stone-800/80 text-xs text-stone-400">
                            Belum memiliki akun kasir?{' '}
                            <Link href={route('register')} className="text-[#E5C185] hover:text-[#edd09e] font-semibold">
                                Daftar Akun
                            </Link>
                        </div>
                    </form>
                </div>

                {/* Kartu Informasi Akun Demo */}
                <div className="mt-6 bg-[#181412] border border-stone-800/80 p-4 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5C185] mb-2">
                        Akun Demo Seeder
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-stone-400">
                        <div className="bg-[#1C1815] border border-stone-800/70 px-3 py-2">
                            <span className="text-[10px] uppercase tracking-wider text-stone-500 block">Admin</span>
                            <span className="text-stone-200 font-medium">admin@cibo.test</span>
                            <span className="text-stone-500 block">Sandi: password</span>
                        </div>
                        <div className="bg-[#1C1815] border border-stone-800/70 px-3 py-2">
                            <span className="text-[10px] uppercase tracking-wider text-stone-500 block">Kasir</span>
                            <span className="text-stone-200 font-medium">kasir@cibo.test</span>
                            <span className="text-stone-500 block">Sandi: password</span>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}