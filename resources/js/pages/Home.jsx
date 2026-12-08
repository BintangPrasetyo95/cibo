import React from 'react';
import { Head, Link } from '@inertiajs/react';

export default function Home({ pesan }) {
    return (
        <div className="bg-[#09090B] text-zinc-100 min-h-screen flex flex-col items-center justify-center px-6 text-center">
            <Head title="CIBO" />
            <div className="max-w-lg space-y-7">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-[0.14em] text-white">
                    CIBO
                </h1>
                <p className="text-zinc-400 text-base leading-relaxed">{pesan}</p>
                <div className="pt-2 flex flex-wrap justify-center gap-4">
                    <Link
                        href={route('film.index')}
                        className="bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs tracking-wide px-6 py-3 rounded-md transition-colors"
                    >
                        Katalog Film
                    </Link>
                    <Link
                        href={route('login')}
                        className="bg-[#111114] hover:bg-[#18181C] text-zinc-200 font-medium text-xs tracking-wide px-6 py-3 rounded-md transition-colors"
                    >
                        Masuk
                    </Link>
                </div>
            </div>
        </div>
    );
}
