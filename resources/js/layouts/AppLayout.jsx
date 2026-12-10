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

    const isAdmin = user?.peran === 'admin';
    const isKasir = user?.peran === 'kasir';

    const daftarNav = [
        {
            label: 'Katalog Film',
            href: route('film.index'),
            aktif: isRuteAktif('film.*'),
            tampil: true,
        },
        {
            label: 'Jadwal Tayang',
            href: route('jadwal.index'),
            aktif: isRuteAktif('jadwal.*'),
            tampil: true,
        },
        {
            label: isKasir ? 'Loket Tiket' : 'Pemesanan',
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
            <header className="sticky top-0 z-40 border-b border-stone-800/90 bg-[#14110F]/95 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    {/* Kiri: Identitas Merek CIBO */}
                    <div className="flex items-center gap-8">
                        <Link
                            href={route('film.index')}
                            className="inline-flex items-center gap-3 group shrink-0"
                        >
                            <span className="inline-flex items-center justify-center w-9 h-9 bg-[#1C1815] border border-[#E5C185]/40 group-hover:border-[#E5C185] transition-colors">
                                <svg
                                    className="w-4 h-4 text-[#E5C185]"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13ZM9.5 8.75v6.5L15.25 12 9.5 8.75Z" />
                                </svg>
                            </span>
                            <div className="leading-none">
                                <span className="text-sm font-bold tracking-[0.24em] text-[#F5F2EE] block">
                                    CIBO
                                </span>
                                <span className="text-[9px] uppercase tracking-[0.2em] text-[#E5C185]/80 mt-0.5 block">
                                    {isAdmin ? 'Admin Studio' : isKasir ? 'Loket Kasir' : 'Cinema Lounge'}
                                </span>
                            </div>
                        </Link>

                        {/* Menu Utama Desktop */}
                        <nav className="hidden md:flex items-center gap-1">
                            {daftarNav.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`px-3.5 py-2 text-xs tracking-wide transition-colors border-b-2 ${
                                        item.aktif
                                            ? 'border-[#E5C185] text-[#E5C185] font-semibold'
                                            : 'border-transparent text-stone-300 hover:text-[#F5F2EE] hover:border-stone-700 font-medium'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    {/* Kanan: Aksi Cepat Berdasarkan Peran & Status Login */}
                    <div className="hidden md:flex items-center gap-2.5">
                        {/* Aksi Cepat Khusus Admin */}
                        {izin.kelolaFilm && (
                            <Link
                                href={route('film.create')}
                                className="inline-flex items-center gap-1.5 border border-[#E5C185]/45 hover:bg-[#E5C185] text-[#E5C185] hover:text-[#14110F] text-[11px] font-semibold px-3 py-1.5 transition-colors"
                            >
                                <span>+</span>
                                <span>Film</span>
                            </Link>
                        )}

                        {izin.kelolaJadwal && (
                            <Link
                                href={route('jadwal.create')}
                                className="inline-flex items-center gap-1.5 border border-stone-700 hover:border-[#E5C185] text-stone-300 hover:text-[#E5C185] text-[11px] font-semibold px-3 py-1.5 transition-colors"
                            >
                                <span>+</span>
                                <span>Jadwal</span>
                            </Link>
                        )}

                        {/* Aksi Cepat Khusus Kasir (Loket) */}
                        {isKasir && (
                            <Link
                                href={route('jadwal.index')}
                                className="inline-flex items-center gap-1.5 bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-[11px] font-semibold px-3.5 py-1.5 transition-colors"
                            >
                                <span>+</span>
                                <span>Jual Tiket</span>
                            </Link>
                        )}

                        {user ? (
                            <div className="flex items-center gap-3 pl-3 ml-1 border-l border-stone-800">
                                <div className="flex items-center gap-2.5 bg-[#1C1815] border border-stone-800 px-3 py-1.5">
                                    <div className="text-right leading-tight">
                                        <p className="text-xs font-medium text-[#F5F2EE] max-w-[140px] truncate">
                                            {user.name}
                                        </p>
                                    </div>
                                    <span
                                        className={`text-[9px] font-bold uppercase tracking-[0.16em] px-1.5 py-0.5 ${
                                            isAdmin
                                                ? 'bg-[#E5C185] text-[#14110F]'
                                                : 'bg-stone-800 text-[#E5C185] border border-[#E5C185]/30'
                                        }`}
                                    >
                                        {user.peran}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="border border-stone-800 hover:border-rose-400/50 hover:text-rose-300 text-stone-400 text-xs font-medium px-3 py-1.5 transition-colors cursor-pointer"
                                >
                                    Keluar
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2.5 pl-2">
                                <span className="text-[11px] text-stone-500 hidden lg:inline mr-1">
                                    Mode Pengunjung
                                </span>
                                <Link
                                    href={route('login')}
                                    className="border border-stone-700 hover:border-[#E5C185]/60 text-stone-200 hover:text-[#E5C185] text-xs font-medium px-3.5 py-1.5 transition-colors"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-1.5 transition-colors"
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
                        className="md:hidden border border-stone-800 bg-[#1C1815] px-3 py-1.5 text-xs text-stone-200 hover:border-[#E5C185] cursor-pointer"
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
                                            ? 'bg-[#E5C185]/15 text-[#E5C185] font-semibold border-l-2 border-[#E5C185]'
                                            : 'text-stone-300 hover:bg-stone-800/60'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        {(izin.kelolaFilm || izin.kelolaJadwal || isKasir) && (
                            <div className="pt-2 border-t border-stone-800 flex flex-wrap gap-2">
                                {izin.kelolaFilm && (
                                    <Link
                                        href={route('film.create')}
                                        onClick={() => setMenuTerbuka(false)}
                                        className="border border-[#E5C185]/45 text-[#E5C185] text-xs font-semibold px-3 py-1.5"
                                    >
                                        + Film
                                    </Link>
                                )}
                                {izin.kelolaJadwal && (
                                    <Link
                                        href={route('jadwal.create')}
                                        onClick={() => setMenuTerbuka(false)}
                                        className="border border-stone-700 text-stone-300 text-xs font-semibold px-3 py-1.5"
                                    >
                                        + Jadwal
                                    </Link>
                                )}
                                {isKasir && (
                                    <Link
                                        href={route('jadwal.index')}
                                        onClick={() => setMenuTerbuka(false)}
                                        className="bg-[#E5C185] text-[#14110F] text-xs font-semibold px-3 py-1.5"
                                    >
                                        + Jual Tiket
                                    </Link>
                                )}
                            </div>
                        )}

                        <div className="pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-2">
                            {user ? (
                                <>
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="text-[#F5F2EE] font-medium">
                                            {user.name}
                                        </span>
                                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-[#E5C185]/15 text-[#E5C185]">
                                            {user.peran}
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
                                <div className="flex items-center gap-2 w-full">
                                    <Link
                                        href={route('login')}
                                        className="flex-1 text-center border border-stone-700 text-stone-200 text-xs px-3.5 py-2"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="flex-1 text-center bg-[#E5C185] text-[#14110F] text-xs font-semibold px-3.5 py-2"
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
            <footer className="border-t border-stone-800/80 bg-[#181412] py-6 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-3 text-[11px] text-stone-500">
                    <span>CIBO &mdash; Cinema Booking System</span>
                    <span>
                        {isAdmin
                            ? 'Panel Manajemen Studio & Laporan'
                            : isKasir
                            ? 'Terminal Loket Pemesanan Tiket'
                            : 'Katalog Film & Jadwal Tayang'}
                    </span>
                </div>
            </footer>
        </div>
    );
}