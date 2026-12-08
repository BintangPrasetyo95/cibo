import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kartu from '@/components/Kartu';

export default function Register({ judul }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        peran: 'kasir',
    });

    function kirim(e) {
        e.preventDefault();
        post(route('register'));
    }

    const inputClass = (hasError) =>
        `w-full rounded-md px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 bg-[#09090B] transition-colors focus:outline-none focus:ring-1 ${
            hasError ? 'ring-1 ring-rose-500/70 focus:ring-rose-500' : 'focus:ring-white/25'
        }`;

    return (
        <AppLayout>
            <Head title={judul || 'Daftar'} />

            <div className="max-w-md mx-auto my-10">
                <div className="mb-10">
                    <h1 className="text-2xl font-bold text-white tracking-tight">Daftar Akun</h1>
                    <p className="text-sm text-zinc-500 mt-1.5">Buat akun baru untuk mengakses sistem CIBO.</p>
                </div>

                <Kartu>
                    <form onSubmit={kirim} className="space-y-5">
                        <div>
                            <label htmlFor="name" className="block text-xs font-medium text-zinc-400 mb-2">
                                Nama Lengkap <span className="text-rose-400">*</span>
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
                            />
                            {errors.email && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="peran" className="block text-xs font-medium text-zinc-400 mb-2">
                                Peran Akun <span className="text-rose-400">*</span>
                            </label>
                            <select
                                id="peran"
                                value={data.peran}
                                onChange={(e) => setData('peran', e.target.value)}
                                className={inputClass(errors.peran)}
                            >
                                <option value="kasir">Kasir / Petugas Loket</option>
                                <option value="admin">Administrator</option>
                            </select>
                            {errors.peran && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.peran}</p>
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
                                placeholder="Minimal 8 karakter"
                            />
                            {errors.password && (
                                <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="block text-xs font-medium text-zinc-400 mb-2">
                                Ulangi Kata Sandi <span className="text-rose-400">*</span>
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
                                className={`w-full py-2.5 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                                    processing
                                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                        : 'bg-white hover:bg-zinc-200 text-zinc-950'
                                }`}
                            >
                                {processing ? 'Mendaftarkan…' : 'Daftar'}
                            </button>
                        </div>

                        <div className="text-center pt-4 text-xs text-zinc-500">
                            Sudah punya akun?{' '}
                            <Link href={route('login')} className="text-white hover:text-zinc-300 font-medium">
                                Masuk
                            </Link>
                        </div>
                    </form>
                </Kartu>
            </div>
        </AppLayout>
    );
}
