import React, { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, router } from '@inertiajs/react';

export default function LaporanIndex({
    bulan = '',
    filter_jenis = 'ALL',
    filter_status = 'ALL',
    data = {},
    detail_warga = [],
}) {
    const [selectedBulan, setSelectedBulan] = useState(bulan || '');
    const [selectedJenis, setSelectedJenis] = useState(filter_jenis || 'ALL');
    const [selectedStatus, setSelectedStatus] = useState(filter_status || 'ALL');

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const totalPemasukan = Number(data?.total_pemasukan || 0);
    const totalIuran = Number(data?.total_iuran || 0);
    const kasMasuk = Number(data?.kas_masuk || 0);
    const totalPengeluaran = Number(data?.total_pengeluaran || 0);
    const totalSetor = Number(data?.total_setor || 0);
    const kasKeluar = Number(data?.kas_keluar || 0);
    const saldo = Number(data?.saldo || 0);
    const totalTunggakan = Number(data?.total_tunggakan || 0);
    const pemasukanList = Array.isArray(data?.pemasukan) ? data.pemasukan : [];
    const wargaList = Array.isArray(detail_warga) ? detail_warga : [];

    const getKategoriLabel = (jenis) => {
        const labels = {
            IURAN_SAMPAH: 'Iuran Sampah',
            SUMBANGAN: 'Sumbangan',
            KEGIATAN_RT: 'Kegiatan RT',
            KEBERSIHAN: 'Kebersihan',
            DENDA: 'Denda',
        };
        return labels[jenis] || String(jenis || '').replace(/_/g, ' ');
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(
            '/bendahara/laporan',
            {
                bulan: selectedBulan,
                jenis: selectedJenis,
                status: selectedStatus,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const downloadPdf = () => {
        window.location.href = `/bendahara/laporan/export-pdf?bulan=${encodeURIComponent(
            selectedBulan
        )}&jenis=${encodeURIComponent(selectedJenis)}`;
    };

    const downloadExcel = () => {
        window.location.href = `/bendahara/laporan/export-excel?bulan=${encodeURIComponent(
            selectedBulan
        )}&jenis=${encodeURIComponent(selectedJenis)}`;
    };

    return (
        <>
            <Head title="Laporan Keuangan RT" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER & TOMBOL DOWNLOAD ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Rekap Kas &amp; Iuran RT
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                Laporan <span className="text-emerald-300">Keuangan RT</span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Ringkasan iuran masuk, kas masuk/keluar, tunggakan, dan setoran paguyuban.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={downloadPdf}
                                className="bg-rose-900 hover:bg-rose-800 text-white px-4 py-2.5 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                Export PDF
                            </button>
                            <button
                                type="button"
                                onClick={downloadExcel}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                Export Excel
                            </button>
                        </div>
                    </div>
                </div>

                {/* ═══ FILTER LENGKAP ═══ */}
                <div className="bg-white p-4 md:p-5 rounded-3xl shadow-xs border border-emerald-950/10">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                Bulan
                            </label>
                            <input
                                type="month"
                                value={selectedBulan}
                                onChange={(e) => setSelectedBulan(e.target.value)}
                                className="w-full border border-emerald-950/15 rounded-2xl px-3.5 py-2.5 text-xs md:text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-emerald-950 cursor-pointer"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                Jenis Iuran
                            </label>
                            <select
                                value={selectedJenis}
                                onChange={(e) => setSelectedJenis(e.target.value)}
                                className="w-full border border-emerald-950/15 rounded-2xl px-3.5 py-2.5 text-xs md:text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-emerald-950 cursor-pointer"
                            >
                                <option value="ALL">Semua Jenis</option>
                                <option value="IURAN_SAMPAH">Iuran Sampah</option>
                                <option value="SUMBANGAN">Sumbangan</option>
                                <option value="KEGIATAN_RT">Kegiatan RT</option>
                                <option value="KEBERSIHAN">Kebersihan</option>
                                <option value="DENDA">Denda</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                Status Warga
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full border border-emerald-950/15 rounded-2xl px-3.5 py-2.5 text-xs md:text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-emerald-950 cursor-pointer"
                            >
                                <option value="ALL">Semua Status</option>
                                <option value="LUNAS">Lunas</option>
                                <option value="BELUM_LUNAS">Belum Lunas</option>
                                <option value="TIDAK_ADA_TAGIHAN">Tidak Ada Tagihan</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors shadow-xs h-[42px] w-full cursor-pointer"
                        >
                            Tampilkan Laporan
                        </button>
                    </form>
                </div>

                {/* ═══ KARTU STATISTIK ═══ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {/* 1. Total Pemasukan */}
                    <div className="bg-emerald-50/75 rounded-3xl p-5 border border-emerald-200 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-emerald-800 font-bold text-[11px] uppercase tracking-wider">
                                    Total Pemasukan
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                    Masuk
                                </span>
                            </div>
                            <h3 className="text-2xl font-black text-emerald-700 tabular-nums">
                                {rupiah(totalPemasukan)}
                            </h3>
                        </div>
                        <div className="mt-3 text-xs text-emerald-950/75 font-medium border-t border-emerald-200/80 pt-2.5 space-y-1">
                            <p className="flex justify-between">
                                <span>Iuran:</span>
                                <span className="font-bold tabular-nums">{rupiah(totalIuran)}</span>
                            </p>
                            <p className="flex justify-between">
                                <span>Kas Masuk:</span>
                                <span className="font-bold tabular-nums">{rupiah(kasMasuk)}</span>
                            </p>
                        </div>
                    </div>

                    {/* 2. Total Pengeluaran */}
                    <div className="bg-rose-50/75 rounded-3xl p-5 border border-rose-200 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-rose-900 font-bold text-[11px] uppercase tracking-wider">
                                    Total Pengeluaran
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-rose-900 border border-rose-200 px-2 py-0.5 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                    Keluar
                                </span>
                            </div>
                            <h3 className="text-2xl font-black text-rose-900 tabular-nums">
                                {rupiah(totalPengeluaran)}
                            </h3>
                        </div>
                        <div className="mt-3 text-xs text-rose-950/75 font-medium border-t border-rose-200/80 pt-2.5 space-y-1">
                            <p className="flex justify-between">
                                <span>Setor Paguyuban:</span>
                                <span className="font-bold tabular-nums">{rupiah(totalSetor)}</span>
                            </p>
                            <p className="flex justify-between">
                                <span>Kas Keluar:</span>
                                <span className="font-bold tabular-nums">{rupiah(kasKeluar)}</span>
                            </p>
                        </div>
                    </div>

                    {/* 3. Saldo Kas Akhir */}
                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs flex flex-col justify-between">
                        <div>
                            <p className="text-emerald-950/60 font-bold text-[11px] uppercase tracking-wider mb-1.5">
                                Saldo Kas Akhir
                            </p>
                            <h3
                                className={`text-2xl font-black tabular-nums ${
                                    saldo < 0 ? 'text-rose-900' : 'text-emerald-950'
                                }`}
                            >
                                {rupiah(saldo)}
                            </h3>
                        </div>
                        <div className="mt-3 text-xs text-emerald-950/60 font-medium border-t border-emerald-950/10 pt-2.5">
                            Pemasukan dikurangi Pengeluaran
                        </div>
                    </div>

                    {/* 4. Tunggakan */}
                    <div className="bg-rose-50/55 border border-rose-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-rose-900 font-bold text-[11px] uppercase tracking-wider">
                                    Tunggakan
                                </span>
                                <span className="w-2 h-2 rounded-full bg-rose-800" />
                            </div>
                            <h3 className="text-2xl font-black text-rose-900 tabular-nums">
                                {rupiah(totalTunggakan)}
                            </h3>
                        </div>
                        <div className="mt-3 text-xs text-rose-950/70 font-medium border-t border-rose-200/80 pt-2.5">
                            Tagihan belum terbayar periode ini
                        </div>
                    </div>
                </div>

                {/* ═══ GRID UTAMA ═══ */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* Rincian Kategori (Kiri) */}
                    <div className="lg:col-span-1 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                            <h2 className="text-sm font-extrabold text-emerald-950">
                                Pemasukan Per Kategori
                            </h2>
                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                Masuk
                            </span>
                        </div>

                        <div className="p-5 space-y-4">
                            {pemasukanList.length === 0 && kasMasuk === 0 ? (
                                <p className="text-center text-emerald-950/60 py-6 text-xs font-medium">
                                    Belum ada data pemasukan pada filter ini.
                                </p>
                            ) : (
                                <>
                                    {pemasukanList.map((kat, idx) => {
                                        const nominalKat = Number(kat?.total || 0);
                                        const persen =
                                            totalPemasukan > 0
                                                ? Math.min(100, (nominalKat / totalPemasukan) * 100)
                                                : 0;
                                        return (
                                            <div key={idx}>
                                                <div className="flex justify-between items-center mb-1.5">
                                                    <p className="font-bold text-emerald-950 text-xs">
                                                        {getKategoriLabel(kat?.jenis)}
                                                    </p>
                                                    <p className="font-extrabold text-emerald-700 text-xs font-mono tabular-nums">
                                                        {rupiah(nominalKat)}
                                                    </p>
                                                </div>
                                                <div className="w-full bg-emerald-50 border border-emerald-950/10 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                                                        style={{ width: `${persen}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {kasMasuk > 0 && (
                                        <div className="pt-1">
                                            <div className="flex justify-between items-center mb-1.5">
                                                <p className="font-bold text-emerald-950 text-xs">
                                                    Kas Masuk Manual
                                                </p>
                                                <p className="font-extrabold text-emerald-700 text-xs font-mono tabular-nums">
                                                    {rupiah(kasMasuk)}
                                                </p>
                                            </div>
                                            <div className="w-full bg-emerald-50 border border-emerald-950/10 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-emerald-700 h-2 rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${
                                                            totalPemasukan > 0
                                                                ? Math.min(100, (kasMasuk / totalPemasukan) * 100)
                                                                : 0
                                                        }%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            <div className="mt-4 pt-4 border-t border-dashed border-emerald-950/15 flex justify-between items-center">
                                <p className="font-extrabold text-emerald-950 uppercase text-xs">
                                    Total Pemasukan
                                </p>
                                <p className="font-black text-emerald-700 text-sm font-mono tabular-nums">
                                    {rupiah(totalPemasukan)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tabel Rincian Warga (Kanan) */}
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex justify-between items-center">
                            <h2 className="text-sm font-extrabold text-emerald-950">
                                Rincian Iuran Warga
                            </h2>
                            <span className="text-xs font-bold bg-white text-emerald-950 border border-emerald-950/15 px-3 py-1 rounded-full tabular-nums">
                                {wargaList.length} Warga
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs md:text-sm text-left min-w-[540px]">
                                <thead className="bg-white border-b border-emerald-950/10">
                                    <tr>
                                        <th className="px-5 py-3.5 font-bold text-emerald-950/60 uppercase text-[11px] tracking-wider">
                                            Nama KK / Usaha
                                        </th>
                                        <th className="px-5 py-3.5 font-bold text-emerald-950/60 uppercase text-[11px] tracking-wider text-right">
                                            Tagihan
                                        </th>
                                        <th className="px-5 py-3.5 font-bold text-emerald-950/60 uppercase text-[11px] tracking-wider text-right">
                                            Dibayar
                                        </th>
                                        <th className="px-5 py-3.5 font-bold text-emerald-950/60 uppercase text-[11px] tracking-wider text-center">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {wargaList.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-8 text-emerald-950/60 font-medium">
                                                Tidak ada data warga yang cocok dengan filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        wargaList.map((kk) => {
                                            const isBelum = kk?.status === 'BELUM_LUNAS';
                                            return (
                                                <tr
                                                    key={kk.id}
                                                    className={`transition-colors ${
                                                        isBelum
                                                            ? 'bg-rose-50/35 hover:bg-rose-50/65'
                                                            : 'hover:bg-emerald-50/35'
                                                    }`}
                                                >
                                                    <td className="px-5 py-3.5">
                                                        <p className="font-bold text-emerald-950">{kk?.nama_kk}</p>
                                                        <p className="text-[11px] text-emerald-950/60 font-mono mt-0.5 tabular-nums">
                                                            {kk?.nik_kk} {kk?.tipe ? `• ${kk.tipe}` : ''}
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right font-bold text-emerald-950 font-mono tabular-nums">
                                                        {rupiah(kk?.total_tagihan)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right font-extrabold text-emerald-700 font-mono tabular-nums">
                                                        {rupiah(kk?.total_lunas)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-center">
                                                        {kk?.status === 'LUNAS' && (
                                                            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-[11px] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                                                Lunas
                                                            </span>
                                                        )}
                                                        {kk?.status === 'BELUM_LUNAS' && (
                                                            <span className="inline-flex items-center gap-1.5 text-rose-900 font-bold text-[11px] bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                                                Belum Lunas
                                                            </span>
                                                        )}
                                                        {kk?.status === 'TIDAK_ADA_TAGIHAN' && (
                                                            <span className="inline-block text-emerald-950/60 font-bold text-[11px] bg-emerald-50/50 border border-emerald-950/10 px-3 py-1 rounded-full">
                                                                Kosong
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>

            </div>
        </>
    );
}

LaporanIndex.layout = (page) => <AppLayout title="Laporan Keuangan RT">{page}</AppLayout>;