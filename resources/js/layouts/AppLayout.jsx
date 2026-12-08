import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import PesanFlash from '@/components/PesanFlash';

export default function AppLayout({ children }) {
    const { auth, can } = usePage().props;

    return (
        <div className="bg-[#221E1B] text-[#F5F2EE] min-h-screen flex flex-col relative overflow-x-clip">
            {/* Abstract Flowing Curves Background */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                <svg
                    className="absolute -top-20 -right-24 w-[820px] h-[820px] text-[#E5C185]/[0.06]"
                    viewBox="0 0 800 800"
                    fill="none"
                >
                    <path
                        d="M-40 240C120 120 260 360 440 220C620 80 720 260 840 160"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    <path
                        d="M-20 320C160 180 300 440 480 290C660 140 740 330 860 220"
                        stroke="currentColor"
                        strokeWidth="1.2"
                    />
                    <path
                        d="M20 410C200 260 340 520 520 360C700 200 760 400 880 290"
                        stroke="currentColor"
                        strokeWidth="0.9"
                    />
                </svg>
                <svg
                    className="absolute -bottom-24 -left-24 w-[760px] h-[760px] text-[#F5F2EE]/[0.04]"
                    viewBox="0 0 800 800"
                    fill="none"
                >
                    <path
                        d="M-60 560C120 420 280 680 460 500C640 320 740 520 860 400"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    <path
                        d="M-40 640C150 500 310 740 500 560C690 380 760 580 880 460"
                        stroke="currentColor"
                        strokeWidth="1"
                    />
                </svg>
            </div>

            <header className="fixed top-0 inset-x-0 z-50 bg-[#221E1B]/85 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex justify-between items-center gap-3">
                    <Link
                        href={route('film.index')}
                        className="text-base sm:text-lg font-bold tracking-[0.12em] text-[#F5F2EE] hover:text-[#E5C185] transition-colors shrink-0"
                    >
                        CIBO
                    </Link>

                    <nav className="flex items-center gap-4 sm:gap-7 text-xs tracking-wide">
                        <Link
                            href={route('film.index')}
                            className="text-stone-300 hover:text-[#F5F2EE] transition-colors whitespace-nowrap"
                        >
                            Katalog
                        </Link>
                        <Link
                            href={route('jadwal.index')}
                            className="text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors"
                        >
                            Jadwal
                        </Link>
                        {can?.kelolaPemesanan && (
                            <Link
                                href={route('pemesanan.index')}
                                className="text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors"
                            >
                                Pemesanan
                            </Link>
                        )}
                        {can?.melihatLaporan && (
                            <Link
                                href={route('laporan.index')}
                                className="text-xs font-medium tracking-wide text-stone-300 hover:text-[#E5C185] transition-colors"
                            >
                                Laporan
                            </Link>
                        )}

                        {auth?.user ? (
                            <div className="flex items-center gap-3 sm:gap-5 pl-3 sm:pl-5">
                                <span className="text-stone-400 hidden sm:inline">
                                    <span className="text-[#F5F2EE] font-medium">{auth.user.name}</span>
                                    <span className="text-stone-600 mx-2">/</span>
                                    <span className="uppercase tracking-widest text-[10px] text-[#E5C185] font-semibold">
                                        {auth.user.peran}
                                    </span>
                                </span>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="text-stone-400 hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
                                >
                                    Keluar
                                </Link>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 sm:gap-5 pl-3 sm:pl-5">
                                <Link
                                    href={route('login')}
                                    className="text-stone-300 hover:text-[#F5F2EE] transition-colors whitespace-nowrap"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="bg-[#E5C185] hover:bg-[#edd09e] text-[#221E1B] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-md font-semibold transition-colors whitespace-nowrap"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            <main className="relative z-10 flex-grow max-w-6xl w-full mx-auto px-5 sm:px-8 pt-24 sm:pt-28 pb-12">
                <PesanFlash />
                {children}
            </main>

            <footer className="relative z-10 py-10 mt-8 bg-[#1C1815]/50">
                <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-stone-400">
                    <div className="flex items-center gap-3">
                        <span className="font-bold tracking-[0.14em] text-[#F5F2EE]">CIBO</span>
                        <span className="text-stone-600">&middot;</span>
                        <span className="text-stone-400">Pesan tiket bioskop tanpa antre.</span>
                    </div>
                    <p className="text-stone-500">&copy; 2025 CIBO. Hak cipta dilindungi.</p>
                </div>
            </footer>
        </div>
    );
}
