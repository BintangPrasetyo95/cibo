import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Register({ judul }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function kirim(e) {
        e.preventDefault();
        post(route('register'));
    }

    const inputClass = (hasError) =>
        `w-full px-3.5 py-2.5 text-sm text-[#F5F2EE] placeholder-stone-500 bg-[#14110F] border transition-colors focus:outline-none ${
            hasError
                ? 'border-rose-500/80 focus:border-rose-400'
                : 'border-stone-800 focus:border-[#E5C185]'
        }`;

    return (
        <AppLayout>
            <Head title={judul || 'Daftar Akun'} />

            <div className="max-w-md mx-auto my-6 sm:my-10">
                <div className="mb-8">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5C185]">
                        Registrasi Staf Loket
                    </span>
                    <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight mt-1">
                        Daftar Akun Baru
                    </h1>
                    <p className="text-sm text-stone-400 mt-1.5">
                        Akun yang didaftarkan melalui halaman ini otomatis terdaftar sebagai staf kasir loket.
                    </p>
                </div>

                <div className="bg-[#1C1815] border border-stone-800 p-6 sm:p-8">
                    <form onSubmit={kirim} className="space-y-5">
                        <div>
                            <label htmlFor="name" className="block text-xs font-medium text-stone-300 mb-2">
                                Nama Lengkap <span className="text-[#E5C185]">*</span>
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className={inputClass(errors.name)}
                                placeholder="Contoh: Budi Santoso"
                                autoFocus
                            />
                            {errors.name && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.name}</p>
                            )}
                        </div>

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
                                placeholder="Minimal 8 karakter"
                            />
                            {errors.password && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="block text-xs font-medium text-stone-300 mb-2">
                                Ulangi Kata Sandi <span className="text-[#E5C185]">*</span>
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className={inputClass(false)}
                                placeholder="Ketik ulang kata sandi"
                            />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className={`w-full py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                                    processing
                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                        : 'bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F]'
                                }`}
                            >
                                {processing ? 'Mendaftarkan...' : 'Daftar'}
                            </button>
                        </div>

                        <div className="text-center pt-4 border-t border-stone-800/80 text-xs text-stone-400">
                            Sudah punya akun?{' '}
                            <Link href={route('login')} className="text-[#E5C185] hover:text-[#edd09e] font-semibold">
                                Masuk
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}