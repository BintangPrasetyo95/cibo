import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Show({ jadwal, judul }) {
    return (
        <AppLayout>
            <Head title={judul || 'Detail Jadwal'} />
            <h1 className="text-2xl font-bold text-[#F5F2EE]">{jadwal.film?.judul}</h1>
            <p className="text-sm text-stone-400">{jadwal.nama_studio} - {jadwal.jam_mulai}</p>
        </AppLayout>
    );
}