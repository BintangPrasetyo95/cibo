import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Create({ judul }) {
    return (
        <AppLayout>
            <Head title={judul || 'Tambah Jadwal'} />
            <h1 className="text-2xl font-bold text-[#F5F2EE]">Tambah Jadwal Tayang</h1>
        </AppLayout>
    );
}