import React from 'react';

export default function Kartu({ judul, children, className = '' }) {
    return (
        <section
            className={`bg-[#1C1815] p-5 sm:p-6 transition-colors hover:bg-[#221D19] ${className}`}
        >
            {judul && (
                <h2 className="font-semibold text-base text-[#F5F2EE] mb-5 tracking-tight">
                    {judul}
                </h2>
            )}
            {children}
        </section>
    );
}
