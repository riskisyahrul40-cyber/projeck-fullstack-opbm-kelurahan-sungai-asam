import React from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

export default function IuranDetail({ keluarga }) {
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const anggota = Array.isArray(keluarga?.anggota) ? keluarga.anggota : [];
    const riwayatIuran = Array.isArray(keluarga?.iuran) ? keluarga.iuran : [];

    const tipeRaw = String(keluarga?.tipe || keluarga?.tipe_keluarga || '').toUpperCase().trim();
    const labelTipe =
        keluarga?.tipe ||
        (tipeRaw.includes('USAHA')
            ? 'Pelaku Usaha'
            : tipeRaw.includes('KOS')
            ? 'Rumah Kos'
            : 'KK Biasa');

    const renderStatusBadge = (status) => {
        if (status === 'DIBATALKAN') {
            return <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">Dibatalkan</span>;
        }
        if (status === 'LUNAS') {
            return (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Lunas
                </span>
            );
        }
        if (status === 'MENUNGGU_VERIFIKASI') {
            return (
                <span className="inline-flex items-center gap-1.5 text-emerald-950 font-bold text-xs bg-emerald-50/75 border border-emerald-950/15 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-950/60" />
                    Menunggu
                </span>
            );
        }
        if (status === 'DITOLAK') {
            return (
                <span className="inline-flex items-center gap-1.5 text-rose-900 font-bold text-xs bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                    Ditolak
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 text-rose-900 font-bold text-xs bg-rose-50/75 border border-rose-200 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                Belum Bayar
            </span>
        );
    };

    return (
        <>
            <Head title={`Detail Warga - ${keluarga?.nama_kk || ''}`} />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HEADER & TOMBOL KEMBALI ═══ */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <Link
                            href="/bendahara/iuran"
                            className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-xs transition-colors"
                        >
                            Kembali
                        </Link>
                        <div>
                            <h1 className="text-2xl font-black text-emerald-950 tracking-tight">
                                Detail Iuran Warga
                            </h1>
                            <p className="text-xs md:text-sm text-emerald-950/60 font-medium">
                                Informasi lengkap KK / usaha, anggota keluarga, dan riwayat iuran
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* ═══ KARTU INFO KK / USAHA ═══ */}
                    <div className="lg:col-span-1 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="bg-emerald-950 text-white p-6 flex items-center gap-3.5">
                            <div className="w-12 h-12 bg-white/15 border border-white/15 text-white rounded-2xl flex items-center justify-center text-xl font-black shrink-0">
                                {keluarga?.nama_kk?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div className="min-w-0">
                                <span className="inline-block bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1">
                                    {labelTipe}
                                </span>
                                <h2 className="font-black text-lg text-white truncate">
                                    {keluarga?.nama_kk || '-'}
                                </h2>
                                <p className="text-xs text-emerald-200 font-mono tabular-nums">
                                    {keluarga?.nik_kk || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="p-6 space-y-4 text-sm">
                            <div>
                                <p className="text-emerald-950/55 text-[11px] font-bold uppercase tracking-wider mb-1">
                                    Tipe Kategori
                                </p>
                                <p className="font-bold text-emerald-950">{labelTipe}</p>
                            </div>
                            <div>
                                <p className="text-emerald-950/55 text-[11px] font-bold uppercase tracking-wider mb-1">
                                    Alamat
                                </p>
                                <p className="font-semibold text-emerald-950">
                                    {keluarga?.alamat || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-emerald-950/55 text-[11px] font-bold uppercase tracking-wider mb-1">
                                    No. HP
                                </p>
                                <p className="font-mono font-bold text-emerald-950 tabular-nums">
                                    {keluarga?.no_hp || '-'}
                                </p>
                            </div>
                            {keluarga?.catatan && (
                                <div className="bg-emerald-50/40 border border-emerald-950/10 rounded-2xl p-3.5">
                                    <p className="text-emerald-950/55 text-[11px] font-bold uppercase tracking-wider mb-1">
                                        {tipeRaw.includes('USAHA') ? 'Detail Usaha / Catatan' : 'Catatan'}
                                    </p>
                                    <p className="font-semibold text-emerald-950 text-xs">
                                        {keluarga.catatan}
                                    </p>
                                </div>
                            )}
                            <div className="bg-emerald-50/75 p-4 rounded-2xl border border-emerald-200">
                                <p className="text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-1">
                                    Nominal Wajib Iuran
                                </p>
                                <p className="font-black text-emerald-700 text-2xl tabular-nums">
                                    {rupiah(keluarga?.nominal_wajib)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ═══ TABEL ANGGOTA & RIWAYAT IURAN ═══ */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Tabel Anggota Keluarga */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h3 className="font-extrabold text-emerald-950 text-base">
                                    Daftar Anggota Keluarga
                                </h3>
                                <span className="text-xs font-bold text-emerald-950/60 tabular-nums">
                                    {anggota.length} orang
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-white border-b border-emerald-950/10">
                                        <tr>
                                            <th className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider">
                                                Nama
                                            </th>
                                            <th className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider">
                                                NIK
                                            </th>
                                            <th className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider">
                                                Peran
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-emerald-950/10">
                                        {anggota.length === 0 ? (
                                            <tr>
                                                <td colSpan="3" className="text-center py-6 text-emerald-950/60 font-medium">
                                                    Belum ada data anggota keluarga.
                                                </td>
                                            </tr>
                                        ) : (
                                            anggota.map((a) => {
                                                const isKepala = a.peran === 'KEPALA_KELUARGA';
                                                return (
                                                    <tr
                                                        key={a.id}
                                                        className="hover:bg-emerald-50/35 transition-colors"
                                                    >
                                                        <td className="px-6 py-4 font-bold text-emerald-950">
                                                            {a.nama}
                                                        </td>
                                                        <td className="px-6 py-4 font-mono text-emerald-950/70 text-xs tabular-nums">
                                                            {a.nik}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                                                                    isKepala
                                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                        : 'bg-white text-emerald-950 border-emerald-950/15'
                                                                }`}
                                                            >
                                                                {String(a.peran || '').replace(/_/g, ' ')}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Tabel Riwayat Iuran */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h3 className="font-extrabold text-emerald-950 text-base">
                                    Riwayat Iuran
                                </h3>
                                <span className="text-xs font-bold text-emerald-950/60 tabular-nums">
                                    {riwayatIuran.length} catatan
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table role="table" className="opbm-tabel-kartu w-full text-sm text-left">
                                    <thead role="rowgroup" className="bg-white border-b border-emerald-950/10">
                                        <tr role="row">
                                            <th role="columnheader" className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider">
                                                Bulan
                                            </th>
                                            <th role="columnheader" className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider">
                                                Judul
                                            </th>
                                            <th role="columnheader" className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider text-right">
                                                Jumlah
                                            </th>
                                            <th role="columnheader" className="px-6 py-3.5 text-emerald-950/60 font-bold uppercase text-[11px] tracking-wider text-center">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody role="rowgroup" className="divide-y divide-emerald-950/10">
                                        {riwayatIuran.length === 0 ? (
                                            <tr role="row">
                                                <td role="cell" colSpan="4" className="text-center py-6 text-emerald-950/60 font-medium">
                                                    Belum ada riwayat iuran.
                                                </td>
                                            </tr>
                                        ) : (
                                            riwayatIuran.map((item) => {
                                                const isUnpaid =
                                                    item.status === 'BELUM' ||
                                                    item.status === 'BELUM_BAYAR' ||
                                                    item.status === 'DITOLAK';
                                                return (
                                                    <tr role="row"
                                                        key={item.id}
                                                        className={`transition-colors ${
                                                            isUnpaid
                                                                ? 'bg-rose-50/35 hover:bg-rose-50/65'
                                                                : 'hover:bg-emerald-50/35'
                                                        }`}
                                                    >
                                                        <td role="cell" data-kolom="Bulan" className="px-6 py-4 font-bold text-emerald-950 whitespace-nowrap tabular-nums">
                                                            {item.bulan}
                                                        </td>
                                                        <td role="cell" data-kolom="Judul" className="px-6 py-4 text-emerald-950/75 font-medium">
                                                            {item.judul}
                                                        </td>
                                                        <td role="cell" data-kolom="Jumlah"
                                                            className={`px-6 py-4 text-right font-extrabold font-mono tabular-nums ${
                                                                item.status === 'LUNAS'
                                                                    ? 'text-emerald-700'
                                                                    : isUnpaid
                                                                    ? 'text-rose-900'
                                                                    : 'text-emerald-950'
                                                            }`}
                                                        >
                                                            {rupiah(item.jumlah)}
                                                        </td>
                                                        <td role="cell" data-kolom="Status" className="px-6 py-4 text-center">
                                                            {renderStatusBadge(item.status)}
                                                            <Link href={`/bendahara/iuran/${item.id}/riwayat`} className="ml-2 text-xs font-bold text-emerald-800 underline">
                                                                Riwayat
                                                            </Link>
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
            </div>
        </>
    );
}

IuranDetail.layout = (page) => <AppLayout title="Detail Warga">{page}</AppLayout>;
