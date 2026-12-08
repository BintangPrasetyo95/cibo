import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Index({ jadwals, judul, can }) {
    return (
        <AppLayout>
            <Head title={judul || 'Jadwal Tayang'} />
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-[#F5F2EE]">Jadwal Tayang Bioskop</h1>
                {can?.tambah && (
                    <Link
                        href={route('jadwal.create')}
                        className="bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-4 py-2.5"
                    >
                        + Tambah Jadwal
                    </Link>
                )}
            </div>
            <div className="space-y-3">
                {jadwals.data.map((j) => (
                    <div key={j.id} className="bg-[#1C1815] p-4 flex justify-between items-center">
                        <div>
                            <p className="text-[#F5F2EE] font-semibold">{j.film?.judul}</p>
                            <p className="text-xs text-stone-400">
                                {j.nama_studio} | {String(j.tanggal).slice(0, 10)} | {j.jam_mulai}
                            </p>
                        </div>
                        <Link
                            href={route('jadwal.show', j.id)}
                            className="text-xs text-[#E5C185] hover:underline"
                        >
                            Detail
                        </Link>
                    </div>
                ))}
            </div>
        </AppLayout>
    );
}