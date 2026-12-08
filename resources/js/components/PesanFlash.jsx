import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function PesanFlash() {
    const { flash } = usePage().props;
    const pesanSukses = flash?.sukses || null;
    const pesanGalat = flash?.galat || null;
    const [ditutup, setDitutup] = useState(false);

    useEffect(() => {
        setDitutup(false);
    }, [pesanSukses, pesanGalat]);

    if (ditutup || (!pesanSukses && !pesanGalat)) {
        return null;
    }

    const adalahGalat = Boolean(pesanGalat);

    return (
        <div
            role={adalahGalat ? 'alert' : 'status'}
            className={`mb-6 flex items-center justify-between gap-4 border px-4 py-3 text-xs ${
                adalahGalat
                    ? 'border-red-500/40 bg-red-500/10 text-red-200'
                    : 'border-[#E5C185]/40 bg-[#E5C185]/10 text-[#F5F2EE]'
            }`}
        >
            <div className="flex items-center gap-2.5">
                <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                        adalahGalat ? 'bg-red-400' : 'bg-[#E5C185]'
                    }`}
                />
                <span>{pesanGalat || pesanSukses}</span>
            </div>

            <button
                type="button"
                onClick={() => setDitutup(true)}
                aria-label="Tutup pemberitahuan"
                className="text-stone-400 hover:text-white transition-colors cursor-pointer px-1"
            >
                âœ•
            </button>
        </div>
    );
}