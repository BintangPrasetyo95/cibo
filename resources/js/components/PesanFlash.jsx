import React from 'react';
import { usePage } from '@inertiajs/react';

export default function PesanFlash() {
    const { flash } = usePage().props;

    if (!flash?.sukses && !flash?.galat) return null;

    return (
        <div className="mb-8 space-y-2">
            {flash?.sukses && (
                <div
                    role="status"
                    className="bg-[#E5C185]/15 px-4 py-3 text-[#E5C185] text-xs font-medium"
                >
                    {flash.sukses}
                </div>
            )}

            {flash?.galat && (
                <div
                    role="alert"
                    className="bg-rose-500/10 px-4 py-3 text-rose-300 text-xs font-medium"
                >
                    {flash.galat}
                </div>
            )}
        </div>
    );
}
