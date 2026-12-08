import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import Kosong from '@/components/Kosong';

const BARIS_KURSI = ['A', 'B', 'C', 'D'];
const NOMOR_KURSI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function formatRupiah(nominal) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(nominal || 0));
}

export default function Create({
    jadwals = [],
    kursiTerisiPerJadwal = {},
    defaultJadwalId = '',
    judul,
}) {
    const initialJadwalId = defaultJadwalId
        ? String(defaultJadwalId)
        : jadwals[0]?.id
          ? String(jadwals[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        jadwal_id: initialJadwalId,
        nama_pemesan: '',
        nomor_kursi: '',
    });

    const jadwalTerpilih = jadwals.find((j) => String(j.id) === String(data.jadwal_id)) || null;
    const daftarTerisi = jadwalTerpilih ? kursiTerisiPerJadwal[jadwalTerpilih.id] || [] : [];
    const setTerisi = new Set(daftarTerisi);

    function handleGantiJadwal(nextId) {
        setData((prev) => ({
            ...prev,
            jadwal_id: nextId,
            nomor_kursi: '',
        }));
    }

    function handlePilihKursi(kode) {
        if (setTerisi.has(kode)) return;
        setData('nomor_kursi', data.nomor_kursi === kode ? '' : kode);
    }

    function handleSubmit(e) {
        e.preventDefault();
        post(route('pemesanan.store'));
    }

    return (
        <AppLayout>
            <Head title={judul || 'Pemesanan Tiket & Pilih Kursi'} />

            <div className="mb-8">
                <Link
                    href={route('pemesanan.index')}
                    className="inline-flex items-center gap-2 text-xs text-stone-400 hover:text-[#E5C185] transition-colors mb-4"
                >
                    <span>â†</span>
                    <span>Kembali ke Daftar Pemesanan</span>
                </Link>

                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5C185] block mb-2">
                    LOKET TIKET BIOSKOP
                </span>
                <h1 className="text-3xl font-bold text-[#F5F2EE] tracking-tight">
                    Pemesanan Tiket & Denah Kursi
                </h1>
            </div>

            {jadwals.length === 0 ? (
                <Kosong
                    pesan="Belum ada jadwal tayang tersedia untuk pemesanan tiket."
                    aksi={
                        <Link
                            href={route('jadwal.index')}
                            className="inline-block bg-[#E5C185] hover:bg-[#edd09e] text-[#14110F] text-xs font-semibold px-5 py-2.5 transition-colors"
                        >
                            Lihat Daftar Jadwal
                        </Link>
                    }
                />
            ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Kolom Kiri: Denah Kursi Interaktif A1-D10 */}
                    <div className="lg:col-span-7 bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8">
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                            <div>
                                <h2 className="text-base font-bold text-[#F5F2EE]">
                                    Pilih Kursi Studio (A1â€“D10)
                                </h2>
                                <p className="text-xs text-stone-400">
                                    Klik satu kursi yang masih tersedia.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 text-[11px] text-stone-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-[#14110F] border border-stone-700 inline-block" />
                                    Tersedia
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-[#E5C185] inline-block" />
                                    Dipilih
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-3 h-3 bg-stone-800 border border-stone-700 inline-block" />
                                    Terisi ({daftarTerisi.length})
                                </span>
                            </div>
                        </div>

                        <div className="text-center text-[11px] tracking-[0.35em] uppercase text-stone-500 border-t-2 border-[#E5C185]/40 pt-2 mb-6">
                            LAYAR BIOSKOP
                        </div>

                        <div className="space-y-2.5 overflow-x-auto pb-2">
                            {BARIS_KURSI.map((baris) => (
                                <div key={baris} className="grid grid-cols-10 gap-2 min-w-[430px]">
                                    {NOMOR_KURSI.map((nomor) => {
                                        const kode = `${baris}${nomor}`;
                                        const terisi = setTerisi.has(kode);
                                        const dipilih = data.nomor_kursi === kode;

                                        return (
                                            <button
                                                key={kode}
                                                type="button"
                                                disabled={terisi}
                                                onClick={() => handlePilihKursi(kode)}
                                                className={`py-2.5 text-center text-xs font-semibold border transition-colors ${
                                                    terisi
                                                        ? 'bg-stone-900/90 text-stone-600 border-stone-800 cursor-not-allowed line-through'
                                                        : dipilih
                                                          ? 'bg-[#E5C185] text-[#14110F] border-[#E5C185] cursor-pointer'
                                                          : 'bg-[#14110F] text-stone-300 border-stone-800 hover:border-[#E5C185] hover:text-[#E5C185] cursor-pointer'
                                                }`}
                                            >
                                                {kode}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>

                        {errors.nomor_kursi && (
                            <p role="alert" className="mt-4 text-xs text-red-400">
                                {errors.nomor_kursi}
                            </p>
                        )}
                    </div>

                    {/* Kolom Kanan: Detail Jadwal, Nama Pemesan, & Konfirmasi */}
                    <div className="lg:col-span-5 bg-[#1C1815] border border-stone-800/80 p-6 sm:p-8 space-y-5 h-fit">
                        <div>
                            <label
                                htmlFor="jadwal_id"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Jadwal Tayang
                            </label>
                            <select
                                id="jadwal_id"
                                value={data.jadwal_id}
                                onChange={(e) => handleGantiJadwal(e.target.value)}
                                className="w-full bg-[#14110F] text-[#F5F2EE] text-xs px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            >
                                {jadwals.map((j) => (
                                    <option key={j.id} value={j.id}>
                                        {j.film?.judul} â€” {j.nama_studio} (
                                        {String(j.tanggal || '').slice(0, 10)}{' '}
                                        {String(j.jam_mulai || '').slice(0, 5)})
                                    </option>
                                ))}
                            </select>
                            {errors.jadwal_id && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.jadwal_id}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="nama_pemesan"
                                className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-2"
                            >
                                Nama Pemesan
                            </label>
                            <input
                                id="nama_pemesan"
                                type="text"
                                value={data.nama_pemesan}
                                onChange={(e) => setData('nama_pemesan', e.target.value)}
                                placeholder="Masukkan nama penonton..."
                                className="w-full bg-[#14110F] text-[#F5F2EE] placeholder-stone-600 text-sm px-3.5 py-2.5 border border-stone-800 focus:outline-none focus:border-[#E5C185]"
                            />
                            {errors.nama_pemesan && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.nama_pemesan}</p>
                            )}
                        </div>

                        <div className="bg-[#14110F] border border-stone-800 p-4 space-y-2 text-xs">
                            <div className="flex justify-between text-stone-400">
                                <span>Studio</span>
                                <span className="text-[#F5F2EE] font-medium">
                                    {jadwalTerpilih?.nama_studio || '-'}
                                </span>
                            </div>
                            <div className="flex justify-between text-stone-400">
                                <span>Kursi Dipilih</span>
                                <span className="text-[#E5C185] font-bold">
                                    {data.nomor_kursi || 'Belum dipilih'}
                                </span>
                            </div>
                            <div className="flex justify-between text-stone-400 pt-2 border-t border-stone-800">
                                <span>Total Bayar</span>
                                <span className="text-base font-bold text-[#F5F2EE]">
                                    {formatRupiah(jadwalTerpilih?.harga_tiket)}
                                </span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#E5C185] hover:bg-[#edd09e] disabled:opacity-50 disabled:cursor-not-allowed text-[#14110F] text-xs font-bold uppercase tracking-wider py-3 transition-colors cursor-pointer"
                        >
                            {processing ? 'Memproses tiket...' : 'Konfirmasi & Cetak Tiket'}
                        </button>
                    </div>
                </form>
            )}
        </AppLayout>
    );
}