import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function LaporanKas({ filters = {}, stats = {}, laporan = {}, bulan_label = 'Semua Waktu' }) {
    const [bulan, setBulan] = useState(filters.bulan || '');
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = (e) => {
        e.preventDefault();
        router.get(
            '/bendahara/laporan/kas',
            { bulan, search },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilter = () => {
        setBulan('');
        setSearch('');
        router.get('/bendahara/laporan/kas', {}, { preserveScroll: true });
    };

    const downloadFile = (type) => {
        const url = `/bendahara/laporan/kas/export-${type}?bulan=${bulan}&search=${search}`;
        window.open(url, '_blank');
    };

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(angka || 0));
    };

    const labelJenisIuran = (jenis) => {
        const map = {
            IURAN_SAMPAH: 'Iuran Sampah',
            SUMBANGAN: 'Sumbangan',
            KEGIATAN_RT: 'Kegiatan RT',
            KEBERSIHAN: 'Kebersihan',
            DENDA: 'Denda',
        };
        return map[jenis] || String(jenis).replace(/_/g, ' ');
    };

    return (
        <>
            <Head title="Laporan Kas RT" />
            <div className="space-y-6 max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HEADER ═══ */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3.5">
                        <Link
                            href="/bendahara/laporan"
                            className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-xs transition-colors"
                        >
                            Kembali
                        </Link>
                        <div>
                            <h1 className="text-2xl font-black text-emerald-950 tracking-tight">
                                Laporan Keuangan Kas
                            </h1>
                            <p className="text-xs md:text-sm text-emerald-950/60 font-medium">
                                Rangkuman pemasukan dan pengeluaran RT.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => downloadFile('excel')}
                            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Excel
                        </button>
                        <button
                            onClick={() => downloadFile('word')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Word
                        </button>
                    </div>
                </div>

                {/* ═══ FILTER ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-4 md:p-5">
                    <form onSubmit={applyFilter} className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="w-full sm:w-64">
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                Bulan
                            </label>
                            <input
                                type="month"
                                value={bulan}
                                onChange={(e) => setBulan(e.target.value)}
                                className="w-full px-3.5 py-2.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-xs md:text-sm font-bold text-emerald-950 cursor-pointer"
                            />
                        </div>
                        <div className="flex-1 w-full">
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                Pencarian
                            </label>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari keterangan..."
                                className="w-full px-3.5 py-2.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-xs md:text-sm font-medium text-emerald-950"
                            />
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                type="submit"
                                className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-xs transition-colors h-[42px] cursor-pointer"
                            >
                                Filter
                            </button>
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="px-6 py-2.5 border border-emerald-950/15 rounded-full hover:bg-emerald-50 transition-colors font-bold text-xs md:text-sm text-emerald-950 h-[42px] cursor-pointer"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                    <p className="text-xs text-emerald-950/60 mt-3 font-semibold">
                        Menampilkan data periode: <span className="text-emerald-700">{bulan_label}</span>
                    </p>
                </div>

                {/* ═══ KARTU STATISTIK (OPSIONAL) ═══ */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-emerald-50/75 border border-emerald-200 rounded-3xl p-6 shadow-xs">
                        <p className="text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-1.5">Total Pemasukan</p>
                        <p className="text-2xl font-black text-emerald-700 tabular-nums">{formatRupiah(stats?.total_masuk || 0)}</p>
                    </div>
                    <div className="bg-rose-50/75 border border-rose-200 rounded-3xl p-6 shadow-xs">
                        <p className="text-rose-900 text-[11px] font-bold uppercase tracking-wider mb-1.5">Total Pengeluaran</p>
                        <p className="text-2xl font-black text-rose-900 tabular-nums">{formatRupiah(stats?.total_keluar || 0)}</p>
                    </div>
                    <div className="bg-white border border-emerald-950/10 rounded-3xl p-6 shadow-xs">
                        <p className="text-emerald-950/60 text-[11px] font-bold uppercase tracking-wider mb-1.5">Saldo Kas</p>
                        <p className={`text-2xl font-black tabular-nums ${stats?.saldo < 0 ? 'text-rose-900' : 'text-emerald-950'}`}>
                            {formatRupiah(stats?.saldo || 0)}
                        </p>
                    </div>
                </div>

                {/* ═══ DETAIL LAPORAN ═══ */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Laporan Pemasukan */}
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/40">
                            <h3 className="text-lg font-black text-emerald-950 flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                                Rincian Pemasukan
                            </h3>
                        </div>
                        <div className="p-6">
                            <table className="w-full text-sm text-left">
                                <thead className="text-emerald-950/60">
                                    <tr>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider">Sumber / Jenis</th>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider text-center">Trx</th>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {Object.entries(laporan?.masuk?.iuran || {}).map(([jenis, data]) => (
                                        <tr key={jenis}>
                                            <td className="py-3 font-bold text-emerald-950">{labelJenisIuran(jenis)}</td>
                                            <td className="py-3 text-center font-mono tabular-nums text-emerald-950/70">{data.count}x</td>
                                            <td className="py-3 text-right font-bold font-mono text-emerald-700 tabular-nums">{formatRupiah(data.total)}</td>
                                        </tr>
                                    ))}
                                    {laporan?.masuk?.manual > 0 && (
                                        <tr>
                                            <td className="py-3 font-bold text-emerald-950">Kas Manual (Lainnya)</td>
                                            <td className="py-3 text-center text-emerald-950/40">-</td>
                                            <td className="py-3 text-right font-bold font-mono text-emerald-700 tabular-nums">{formatRupiah(laporan.masuk.manual)}</td>
                                        </tr>
                                    )}
                                    {Object.keys(laporan?.masuk?.iuran || {}).length === 0 && !laporan?.masuk?.manual && (
                                        <tr>
                                            <td colSpan="3" className="py-6 text-center text-emerald-950/50 font-medium">Belum ada pemasukan di periode ini.</td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="border-t-2 border-emerald-950/20">
                                    <tr>
                                        <td className="pt-4 font-black text-emerald-950 uppercase text-xs">Total Pemasukan</td>
                                        <td className="pt-4"></td>
                                        <td className="pt-4 text-right font-black text-lg text-emerald-700 font-mono tabular-nums">{formatRupiah(stats?.total_masuk || 0)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Laporan Pengeluaran */}
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-rose-50/40">
                            <h3 className="text-lg font-black text-rose-950 flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                                Rincian Pengeluaran
                            </h3>
                        </div>
                        <div className="p-6">
                            <table className="w-full text-sm text-left">
                                <thead className="text-rose-950/60">
                                    <tr>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider">Sumber / Jenis</th>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider text-center">Trx</th>
                                        <th className="pb-3 font-bold uppercase text-[11px] tracking-wider text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-rose-950/10">
                                    {laporan?.keluar?.setoran > 0 && (
                                        <tr>
                                            <td className="py-3 font-bold text-rose-950">Setoran ke Paguyuban</td>
                                            <td className="py-3 text-center text-rose-950/40">-</td>
                                            <td className="py-3 text-right font-bold font-mono text-rose-800 tabular-nums">{formatRupiah(laporan.keluar.setoran)}</td>
                                        </tr>
                                    )}
                                    {laporan?.keluar?.manual > 0 && (
                                        <tr>
                                            <td className="py-3 font-bold text-rose-950">Kas Manual (Lainnya)</td>
                                            <td className="py-3 text-center text-rose-950/40">-</td>
                                            <td className="py-3 text-right font-bold font-mono text-rose-800 tabular-nums">{formatRupiah(laporan.keluar.manual)}</td>
                                        </tr>
                                    )}
                                    {!laporan?.keluar?.setoran && !laporan?.keluar?.manual && (
                                        <tr>
                                            <td colSpan="3" className="py-6 text-center text-rose-950/50 font-medium">Belum ada pengeluaran di periode ini.</td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="border-t-2 border-rose-950/20">
                                    <tr>
                                        <td className="pt-4 font-black text-rose-950 uppercase text-xs">Total Pengeluaran</td>
                                        <td className="pt-4"></td>
                                        <td className="pt-4 text-right font-black text-lg text-rose-800 font-mono tabular-nums">{formatRupiah(stats?.total_keluar || 0)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

LaporanKas.layout = (page) => <AppLayout title="Laporan Kas">{page}</AppLayout>;