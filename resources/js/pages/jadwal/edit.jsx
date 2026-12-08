import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Edit({ judul }) {
    return (
        <AppLayout>
            <Head title={judul || 'Ubah Jadwal'} />
            <h1 className="text-2xl font-bold text-[#F5F2EE]">Ubah Jadwal Tayang</h1>
        </AppLayout>
    );
}