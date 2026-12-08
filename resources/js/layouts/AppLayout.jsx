import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PesanFlash from '@/components/PesanFlash';

function isRuteAktif(pola) {
    try {
        return route().current(pola);
    } catch {
        return false;
    }
}

export default function AppLayout({ children }) {
    const { auth } = usePage().props;
    const user = auth?.user || null;
    const izin = auth?.can || {};
    const [menuTerbuka, setMenuTerbuka] = useState(false);

    const daftarNav = [
        {
            label: 'Katalog',
            href: route('film.index'),
            aktif: isRuteAktif('film.*'),
            tampil: true,
        },
        {
            label: 'Jadwal',
            href: route('jadwal.index'),
            aktif: isRuteAktif('jadwal.*'),
            tampil: true,
        },
        {
            label: 'Pemesanan',
            href: route('pemesanan.index'),
            aktif: isRuteAktif('pemesanan.*'),
            tampil: Boolean(izin.kelolaPemesanan),
        },
        {
            label: 'Laporan',
            href: route('laporan.index'),
            aktif: isRuteAktif('laporan.*'),
            tampil: Boolean(izin.melihatLaporan),
        },
    ].filter((item) => item.tampil);

    function handleLogout() {
        router.post(route('logout'));
    }

    return (
        <div className="min-h-screen bg-[#14110F] text-[#F5F2EE] flex flex-col selection:bg-[#E5C185] selection:text-[#14110F]">
            {/* Bilah Navigasi Utama */}
            <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-[#14110F]/95 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    {/* Kiri: Identitas Merek CIBO */}
                    <div className="flex items-center gap-8">
                        <Link
                            href={route('film.index')}
                            className="inline-flex items-center gap-2.5 group shrink-0"
                        >
                            <span className="inline-flex items-center justify-center w-8 h-8 bg-[#1C1815] border border-[#E5C185]/35 group-hover:border-[#E5C185] transition-colors">
                                <svg
                                    className="w-4 h-4 text-[#E5C185]"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13ZM9.5 8.75v6.5L15.25 12 9.5 8.75Z" />
                                </svg>
                            </span>
                            <div className="leading-none">
                                <span className="text-sm font-bold tracking-[0.22em] text-[#F5F2EE] block">
                                    CIBO
                                </span>
                                <span className="text-[9px] uppercase tracking-[0.2em] text-[#E5C185]/80">
                                    CINEMA SYSTEM
                                </span>
                            </div>
                        </Link>

                        {/* Menu Utama Desktop */}
                        <nav className="hidden md:flex items-center gap-1">
                            {daftarNav.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`px-3.5 py-2 text-xs font-medium tracking-wide transition-colors border-b-2 ${
                                        item.aktif
                                            ? 'border-[#E5C185] text-[#E5C185] font-semibold'
                                            : 'border-transparent text-stone-300 hover:text-[#F5F2EE] hover:border-stone-700'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    {/* Kanan: Aksi Cepat & Profil Pengguna */}
                    <div className="hidden md:flex items-center gap-3">
                        {izin.kelolaFilm && (
                            <Link
                                href={route('film.create')}
                                className="inline-flex items-center gap-1 border border-[#E5C185]/45 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-[11px] font-semibold px-3 py-1.5 transition-colors"
                            >
                                <span>+</span>
                                <span>Film</span>
                            </Link>
                        )}

                        {izin.kelolaJadwal && (
                            <Link
                                href={route('jadwal.create')}
                                className="inline-flex items-center gap-1 border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-[11px] font-semibold px-3 py-1.5 transition-colors"
                            >
                                <span>+</span>
                                <span>Jadwal</span>
                            </Link>
                        )}

                        {user ? (
                            <div className="flex items-center gap-3 pl-3 ml-1 border-l border-stone-800">
                                <div className="text-right leading-tight">
                                    <p className="text-xs font-medium text-[#F5F2EE] max-w-[160px] truncate">
                                        {user.name}
                                    </p>
                                    <span className="inline-block mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#E5C185]">
                                        {user.peran}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="border border-stone-700 hover:border-red-400/60 hover:text-red-300 text-stone-300 text-xs font-medium px-3 py-1.5 transition-colors cursor-pointer"
                                >
                                    Keluar
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 pl-2">
                                <Link
                                    href={route('login')}
                                    className="text-xs font-medium text-stone-300 hover:text-[#E5C185] px-3 py-1.5 transition-colors"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-3.5 py-1.5 transition-colors"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Tombol Hamburger Mobile */}
                    <button
                        type="button"
                        onClick={() => setMenuTerbuka((v) => !v)}
                        aria-label="Buka menu navigasi"
                        className="md:hidden border border-stone-800 px-2.5 py-1.5 text-xs text-stone-300 hover:border-[#E5C185] cursor-pointer"
                    >
                        {menuTerbuka ? 'Tutup' : 'Menu'}
                    </button>
                </div>

                {/* Drawer Navigasi Mobile */}
                {menuTerbuka && (
                    <div className="md:hidden border-t border-stone-800 bg-[#1C1815] px-4 py-4 space-y-3">
                        <div className="flex flex-col gap-1">
                            {daftarNav.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={() => setMenuTerbuka(false)}
                                    className={`px-3 py-2 text-xs font-medium ${
                                        item.aktif
                                            ? 'bg-[#E5C185]/15 text-[#E5C185] font-semibold'
                                            : 'text-stone-300 hover:bg-stone-800/50'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-2">
                            {user ? (
                                <>
                                    <div className="text-xs">
                                        <span className="text-[#F5F2EE] font-medium">
                                            {user.name}
                                        </span>{' '}
                                        <span className="text-[10px] uppercase font-bold text-[#E5C185]">
                                            ({user.peran})
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="border border-stone-700 text-stone-300 text-xs px-3 py-1.5 cursor-pointer"
                                    >
                                        Keluar
                                    </button>
                                </>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={route('login')}
                                        className="border border-stone-700 text-stone-200 text-xs px-3.5 py-1.5"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="bg-[#E5C185] text-[#14110F] text-xs font-semibold px-3.5 py-1.5"
                                    >
                                        Daftar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Konten Halaman */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                <PesanFlash />
                {children}
            </main>

            {/* Footer Ringkas */}
            <footer className="border-t border-stone-800/70 py-6 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-3 text-[11px] text-stone-500">
                    <span>CIBO â€” Cinema Booking System</span>
                    <span>Panel Operasional Bioskop Lokal</span>
                </div>
            </footer>
        </div>
    );
}