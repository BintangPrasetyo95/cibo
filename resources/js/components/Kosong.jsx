import React from 'react';

export default function Kosong({ pesan, aksi }) {
    return (
        <div className="col-span-full py-20 px-6 text-center bg-[#1C1815]">
            <p className="text-zinc-500 mb-5 text-sm">{pesan}</p>
            {aksi}
        </div>
    );
}
