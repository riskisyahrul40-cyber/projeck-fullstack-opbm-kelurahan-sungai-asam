import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function KasIndex({ transaksis, filters = {}, stats = {}, laporan = {}, bulan_label = 'Semua Waktu' }) {
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState('arus_kas');

    // State untuk filter
    const [search, setSearch] = useState(filters.search || '');
    const [bulan, setBulan] = useState(filters.bulan || '');
    const [tipe, setTipe] = useState(filters.tipe || '');
    const [sumber, setSumber] = useState(filters.sumber || '');

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        tanggal: new Date().toISOString().split('T')[0],
        tipe: 'MASUK',
        jumlah: '',
        keterangan: '',
    });

    const applyFilter = (e) => {
        e.preventDefault();
        router.get(
            '/bendahara/kas',
            { search, bulan, tipe, sumber },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilter = () => {
        setSearch('');
        setBulan('');
        setTipe('');
        setSumber('');
        router.get('/bendahara/kas', {}, { preserveScroll: true });
    };

    // ⭐ FUNGSI DOWNLOAD EXCEL & WORD ⭐
    const downloadFile = (type) => {
        // Mengarah ke route yang sudah kita buat di web.php dan LaporanController
        const url = `/bendahara/laporan/kas/export-${type}?bulan=${bulan}&search=${search}`;
        window.open(url, '_blank');
    };

    const openModal = () => {
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        clearErrors();
        setShowModal(false);
    };

    const submit = (e) => {
        e.preventDefault();
        post('/bendahara/kas', {
            preserveScroll: true,
            onSuccess: () => {
                setShowModal(false);
                reset();
            },
        });
    };

    const handleDelete = (id) => {
        if (confirm('Hapus transaksi manual ini?')) {
            router.delete(`/bendahara/kas/${id}`, { preserveScroll: true });
        }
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

    const dataKas = Array.isArray(transaksis?.data) ? transaksis.data : [];
    const links = Array.isArray(transaksis?.links) ? transaksis.links : [];
    const saldo = Number(stats?.saldo || 0);

    return (
        <>
            <Head title="Buku Kas" />
            <div className="space-y-6 max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Arus Kas &amp; Transaksi RT
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                Buku <span className="text-emerald-300">Kas RT</span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Pencatatan uang masuk &amp; keluar (Iuran, Setoran, &amp; Kas Manual).
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openModal}
                            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm shrink-0 cursor-pointer"
                        >
                            + Catat Manual
                        </button>
                    </div>
                </div>

                {/* ═══ KARTU STATISTIK ═══ */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-emerald-50/75 border border-emerald-200 rounded-3xl p-6 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                            <p className="text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
                                Total Uang Masuk
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                Masuk
                            </span>
                        </div>
                        <p className="text-2xl md:text-3xl font-black text-emerald-700 tabular-nums">
                            {formatRupiah(stats?.total_masuk || 0)}
                        </p>
                    </div>

                    <div className="bg-rose-50/75 border border-rose-200 rounded-3xl p-6 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                            <p className="text-rose-900 text-[11px] font-bold uppercase tracking-wider">
                                Total Uang Keluar
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-rose-900 border border-rose-200 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                Keluar
                            </span>
                        </div>
                        <p className="text-2xl md:text-3xl font-black text-rose-900 tabular-nums">
                            {formatRupiah(stats?.total_keluar || 0)}
                        </p>
                    </div>

                    <div className="bg-white border border-emerald-950/10 rounded-3xl p-6 shadow-xs">
                        <p className="text-emerald-950/60 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                            Saldo Kas Saat Ini
                        </p>
                        <p
                            className={`text-2xl md:text-3xl font-black tabular-nums ${
                                saldo < 0 ? 'text-rose-900' : 'text-emerald-950'
                            }`}
                        >
                            {formatRupiah(saldo)}
                        </p>
                    </div>
                </div>

                {/* ═══ TAB NAVIGATION ═══ */}
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('arus_kas')}
                        className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm transition-colors cursor-pointer ${
                            activeTab === 'arus_kas'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white text-emerald-950/75 border border-emerald-950/15 hover:bg-emerald-50'
                        }`}
                    >
                        Arus Kas (Riwayat)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('laporan')}
                        className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm transition-colors cursor-pointer ${
                            activeTab === 'laporan'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white text-emerald-950/75 border border-emerald-950/15 hover:bg-emerald-50'
                        }`}
                    >
                        Laporan Keuangan
                    </button>
                </div>

                {/* ═══ FILTER & PENCARIAN ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-4 md:p-5">
                    <form onSubmit={applyFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                        <div>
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

                        {activeTab === 'arus_kas' && (
                            <>
                                <div>
                                    <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                        Tipe
                                    </label>
                                    <select
                                        value={tipe}
                                        onChange={(e) => setTipe(e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-xs md:text-sm font-bold text-emerald-950 cursor-pointer"
                                    >
                                        <option value="">Semua Tipe</option>
                                        <option value="MASUK">Uang Masuk</option>
                                        <option value="KELUAR">Uang Keluar</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-1.5">
                                        Sumber
                                    </label>
                                    <select
                                        value={sumber}
                                        onChange={(e) => setSumber(e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-xs md:text-sm font-bold text-emerald-950 cursor-pointer"
                                    >
                                        <option value="">Semua Sumber</option>
                                        <option value="MANUAL">Manual</option>
                                        <option value="IURAN">Otomatis (Iuran)</option>
                                        <option value="SETORAN">Otomatis (Setoran)</option>
                                    </select>
                                </div>
                            </>
                        )}

                        <div className={activeTab === 'laporan' ? 'lg:col-span-3' : ''}>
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

                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-xs transition-colors h-[42px] cursor-pointer"
                            >
                                Filter
                            </button>
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="px-4 py-2.5 border border-emerald-950/15 rounded-full hover:bg-emerald-50 transition-colors font-bold text-xs md:text-sm text-emerald-950 h-[42px] cursor-pointer"
                                title="Reset Filter"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </div>

                {/* ═══ TAB 1: ARUS KAS (TABEL TRANSAKSI) ═══ */}
                {activeTab === 'arus_kas' && (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left min-w-[680px]">
                                <thead className="bg-emerald-50/40 border-b border-emerald-950/10 text-emerald-950/60">
                                    <tr>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">Tanggal</th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">Keterangan</th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">Sumber</th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-right">Jumlah</th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {dataKas.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-emerald-950/60 font-medium">
                                                Tidak ada data transaksi yang cocok dengan filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        dataKas.map((k) => {
                                            const isMasuk = k.tipe === 'MASUK';
                                            return (
                                                <tr key={k.id} className={`transition-colors ${!isMasuk ? 'bg-rose-50/30 hover:bg-rose-50/60' : 'hover:bg-emerald-50/35'}`}>
                                                    <td className="px-6 py-4 font-medium text-emerald-950/80 whitespace-nowrap tabular-nums">
                                                        {new Date(k.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-bold text-emerald-950">{k.keterangan}</p>
                                                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-1 border ${isMasuk ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-900 border-rose-200'}`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${isMasuk ? 'bg-emerald-600' : 'bg-rose-800'}`} />
                                                            {isMasuk ? 'Uang Masuk' : 'Uang Keluar'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${k.is_manual ? 'bg-emerald-50/50 text-emerald-950 border-emerald-950/15' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                                            {k.sumber}
                                                        </span>
                                                    </td>
                                                    <td className={`px-6 py-4 text-right font-extrabold font-mono whitespace-nowrap tabular-nums ${isMasuk ? 'text-emerald-700' : 'text-rose-900'}`}>
                                                        {isMasuk ? '+' : '-'} {formatRupiah(k.jumlah)}
                                                    </td>
                                                    <td className="px-6 py-4 text-center whitespace-nowrap">
                                                        {k.is_manual ? (
                                                            <button type="button" onClick={() => handleDelete(k.real_id)} className="text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer">
                                                                Hapus
                                                            </button>
                                                        ) : (
                                                            <span className="text-emerald-950/40 text-xs font-semibold">Terkunci</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* PAGINATION */}
                        {links.length > 3 && (
                            <div className="flex flex-wrap gap-1.5 justify-center p-6 border-t border-emerald-950/10">
                                {links.map((link, i) =>
                                    link.url ? (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            preserveScroll
                                            className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-colors ${link.active ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white text-emerald-950 border border-emerald-950/15 hover:bg-emerald-50'}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span key={i} className="px-4 py-2 rounded-full text-xs md:text-sm font-bold text-emerald-950/35 bg-emerald-50/40 border border-emerald-950/10" dangerouslySetInnerHTML={{ __html: link.label }} />
                                    )
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ═══ TAB 2: LAPORAN KEUANGAN ═══ */}
                {activeTab === 'laporan' && (
                    <div className="space-y-4">
                        
                        {/* ⭐ TOMBOL EXPORT EXCEL & WORD DITAMBAHKAN DI SINI ⭐ */}
                        <div className="flex flex-wrap justify-end gap-2">
                            <button
                                onClick={() => downloadFile('excel')}
                                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Download Excel
                            </button>
                            <button
                                onClick={() => downloadFile('word')}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Download Word
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Laporan Pemasukan */}
                            <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                                <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/40">
                                    <h3 className="text-lg font-black text-emerald-950 flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                                        Rincian Pemasukan (Uang Masuk)
                                    </h3>
                                    <p className="text-xs text-emerald-950/60 mt-1">Berdasarkan filter bulan yang dipilih.</p>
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
                                            {/* Iuran */}
                                            {Object.entries(laporan?.masuk?.iuran || {}).map(([jenis, data]) => (
                                                <tr key={jenis}>
                                                    <td className="py-3 font-bold text-emerald-950">{labelJenisIuran(jenis)}</td>
                                                    <td className="py-3 text-center font-mono tabular-nums text-emerald-950/70">{data.count}x</td>
                                                    <td className="py-3 text-right font-bold font-mono text-emerald-700 tabular-nums">{formatRupiah(data.total)}</td>
                                                </tr>
                                            ))}
                                            {/* Manual */}
                                            {laporan?.masuk?.manual > 0 && (
                                                <tr>
                                                    <td className="py-3 font-bold text-emerald-950">Kas Manual (Lainnya)</td>
                                                    <td className="py-3 text-center text-emerald-950/40">-</td>
                                                    <td className="py-3 text-right font-bold font-mono text-emerald-700 tabular-nums">{formatRupiah(laporan.masuk.manual)}</td>
                                                </tr>
                                            )}
                                            {/* Empty State */}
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
                                        Rincian Pengeluaran (Uang Keluar)
                                    </h3>
                                    <p className="text-xs text-rose-950/60 mt-1">Berdasarkan filter bulan yang dipilih.</p>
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
                                            {/* Setoran Paguyuban */}
                                            {laporan?.keluar?.setoran > 0 && (
                                                <tr>
                                                    <td className="py-3 font-bold text-rose-950">Setoran ke Paguyuban</td>
                                                    <td className="py-3 text-center text-rose-950/40">-</td>
                                                    <td className="py-3 text-right font-bold font-mono text-rose-800 tabular-nums">{formatRupiah(laporan.keluar.setoran)}</td>
                                                </tr>
                                            )}
                                            {/* Manual */}
                                            {laporan?.keluar?.manual > 0 && (
                                                <tr>
                                                    <td className="py-3 font-bold text-rose-950">Kas Manual (Lainnya)</td>
                                                    <td className="py-3 text-center text-rose-950/40">-</td>
                                                    <td className="py-3 text-right font-bold font-mono text-rose-800 tabular-nums">{formatRupiah(laporan.keluar.manual)}</td>
                                                </tr>
                                            )}
                                            {/* Empty State */}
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
                )}
            </div>

            {/* ═══ MODAL TAMBAH TRANSAKSI MANUAL ═══ */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 text-white">
                            <h3 className="font-black text-lg">Catat Transaksi Manual</h3>
                            <p className="text-emerald-200 text-xs mt-0.5">Tambah catatan kas masuk atau keluar di luar iuran otomatis</p>
                        </div>
                        <form onSubmit={submit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">Tipe Transaksi</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className={`cursor-pointer border-2 rounded-2xl p-3 text-center transition-all ${data.tipe === 'MASUK' ? 'border-emerald-600 bg-emerald-50/80' : 'border-emerald-950/10 hover:bg-emerald-50/30'}`}>
                                        <input type="radio" value="MASUK" checked={data.tipe === 'MASUK'} onChange={(e) => setData('tipe', e.target.value)} className="hidden" />
                                        <span className={`block text-xs font-extrabold ${data.tipe === 'MASUK' ? 'text-emerald-700' : 'text-emerald-950/65'}`}>Uang Masuk</span>
                                    </label>
                                    <label className={`cursor-pointer border-2 rounded-2xl p-3 text-center transition-all ${data.tipe === 'KELUAR' ? 'border-rose-800 bg-rose-50/80' : 'border-emerald-950/10 hover:bg-emerald-50/30'}`}>
                                        <input type="radio" value="KELUAR" checked={data.tipe === 'KELUAR'} onChange={(e) => setData('tipe', e.target.value)} className="hidden" />
                                        <span className={`block text-xs font-extrabold ${data.tipe === 'KELUAR' ? 'text-rose-900' : 'text-emerald-950/65'}`}>Uang Keluar</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">Tanggal *</label>
                                <input type="date" value={data.tanggal} onChange={(e) => setData('tanggal', e.target.value)} className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none" required />
                                {errors.tanggal && <p className="text-xs text-rose-900 font-bold mt-1">{errors.tanggal}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">Jumlah (Rp) *</label>
                                <input type="number" value={data.jumlah} onChange={(e) => setData('jumlah', e.target.value)} placeholder="Contoh: 50000" className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-mono font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none tabular-nums" required />
                                {errors.jumlah && <p className="text-xs text-rose-900 font-bold mt-1">{errors.jumlah}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">Keterangan *</label>
                                <input type="text" value={data.keterangan} onChange={(e) => setData('keterangan', e.target.value)} placeholder="Contoh: Beli Sapu & Pengki" className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none" required />
                                {errors.keterangan && <p className="text-xs text-rose-900 font-bold mt-1">{errors.keterangan}</p>}
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer">Batal</button>
                                <button type="submit" disabled={processing} className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer">{processing ? 'Menyimpan...' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

KasIndex.layout = (page) => <AppLayout title="Buku Kas">{page}</AppLayout>;