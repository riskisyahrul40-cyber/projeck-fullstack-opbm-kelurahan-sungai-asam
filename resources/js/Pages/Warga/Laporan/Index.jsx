import AppLayout from '@/Layouts/AppLayout';
import Pilihan from '@/Components/Pilihan';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';

const filterAwal = { bulan: '', jenis: 'ALL', status: 'ALL' };

export default function WargaLaporanIndex({
    keluarga, iuran_kk = [], setoran_kk = [], statistik = {}, filters = filterAwal,
    opsi_jenis = {}, opsi_status = {}, label_filter = {},
}) {
    const form = useForm(filters);
    const parameter = new URLSearchParams(Object.entries(filters).filter(([key, value]) => value && value !== filterAwal[key]));
    const filterAktif = parameter.size > 0;
    const query = filterAktif ? '?' + parameter.toString() : '';
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    function terapkanFilter(event) {
        event.preventDefault();
        form.get('/warga/laporan', { preserveScroll: true, preserveState: 'errors' });
    }

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.7, ease: appleEase },
        },
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
                delayChildren: 0.05,
            },
        },
    };

    const hasTunggakan = Number(statistik.total_belum_kk || 0) > 0;

    // Jika data keluarga tidak ditemukan
    if (!keluarga) {
        return (
            <>
                <Head title="Laporan" />
                <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-emerald-950">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, ease: appleEase }}
                        className="bg-white rounded-[2rem] border border-emerald-950/10 shadow-xs p-10 text-center max-w-md"
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-950/10 text-emerald-950 text-[11px] font-bold uppercase tracking-widest mb-3">
                            Data Kosong
                        </span>
                        <h2 className="text-xl font-extrabold text-emerald-950 tracking-tight">
                            Data Keluarga Tidak Ditemukan
                        </h2>
                        <p className="text-sm text-emerald-950/70 mt-1.5 leading-relaxed">
                            Silakan hubungi pengurus RT Anda untuk sinkronisasi data kepala keluarga.
                        </p>
                    </motion.div>
                </div>
            </>
        );
    }

    // Konfigurasi warna status pembayaran: Hijau = Lunas, Merah = Belum Bayar / Ditolak, Amber = Menunggu
    const statusConfig = (status) => ({
        LUNAS: {
            badgeBg: 'bg-emerald-50',
            badgeText: 'text-emerald-700',
            badgeBorder: 'border-emerald-300',
            dot: 'bg-emerald-600',
            rowBg: 'hover:bg-emerald-50/40',
            accentBar: 'border-l-4 border-l-emerald-600',
            nominalText: 'text-emerald-700',
            label: 'Lunas',
        },
        BELUM: {
            badgeBg: 'bg-red-50',
            badgeText: 'text-red-700',
            badgeBorder: 'border-red-300',
            dot: 'bg-red-600',
            rowBg: 'bg-red-50/30 hover:bg-red-50/60',
            accentBar: 'border-l-4 border-l-red-600',
            nominalText: 'text-red-700',
            label: 'Belum Bayar',
        },
        DITOLAK: {
            badgeBg: 'bg-red-100',
            badgeText: 'text-red-800',
            badgeBorder: 'border-red-300',
            dot: 'bg-red-700',
            rowBg: 'bg-red-50/40 hover:bg-red-50/70',
            accentBar: 'border-l-4 border-l-red-600',
            nominalText: 'text-red-700',
            label: 'Ditolak',
        },
        MENUNGGU_VERIFIKASI: {
            badgeBg: 'bg-amber-50',
            badgeText: 'text-amber-700',
            badgeBorder: 'border-amber-300',
            dot: 'bg-amber-500 animate-pulse',
            rowBg: 'hover:bg-amber-50/30',
            accentBar: 'border-l-4 border-l-amber-500',
            nominalText: 'text-emerald-950',
            label: 'Menunggu Verifikasi',
        },
    }[status] || {
        badgeBg: 'bg-red-50',
        badgeText: 'text-red-700',
        badgeBorder: 'border-red-300',
        dot: 'bg-red-600',
        rowBg: 'hover:bg-emerald-50/40',
        accentBar: 'border-l-4 border-l-emerald-950/20',
        nominalText: 'text-emerald-950',
        label: status,
    });

    return (
        <>
            <Head title="Laporan Pribadi" />

            <div className="space-y-8 max-w-7xl mx-auto pb-14 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">

                {/* ═══ HERO CARD (HIJAU GELAP APPLE SHOWCASE) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 border border-white/10 text-white"
                >
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/25 rounded-full blur-[100px] pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-600/20 rounded-full blur-[90px] pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{
                            backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)',
                            backgroundSize: '28px 28px',
                        }}
                    />

                    <div className="relative p-7 md:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5 mb-4">
                                <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs text-emerald-200 uppercase tracking-widest font-bold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Laporan Pribadi Warga
                                </span>

                                {!filterAktif && hasTunggakan && (
                                    <span className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                        <span className="w-2 h-2 rounded-full bg-white" />
                                        Ada Tagihan Belum Bayar
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    {keluarga.nama_kk}
                                </span>
                            </h1>
                            <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm text-white/85 mt-3 font-medium">
                                <span className="bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 rounded-full font-mono text-white">
                                    NIK KK: {keluarga.nik_kk}
                                </span>
                                <span className="text-emerald-300/70 hidden sm:inline">•</span>
                                <span className="text-white/80">{keluarga.alamat_lengkap}</span>
                            </div>
                        </div>

                        {/* TOMBOL EXPORT */}
                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <a
                                href={'/warga/laporan/export-pdf' + query}
                                target="_blank"
                                rel="noreferrer"
                                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-xl transition-all duration-300"
                            >
                                Export PDF
                            </a>
                            <a
                                href={'/warga/laporan/export-excel' + query}
                                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-xl transition-all duration-300"
                            >
                                Export Excel
                            </a>
                            <a
                                href={'/warga/laporan/cetak' + query}
                                target="_blank"
                                rel="noreferrer"
                                className="bg-white text-emerald-950 hover:bg-emerald-50 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-emerald-950/20 transition-all duration-300"
                            >
                                Cetak Laporan
                            </a>
                        </div>
                    </div>
                </motion.div>

                <section aria-labelledby="filter-laporan" className="grid gap-4 rounded-3xl border border-emerald-950/10 bg-white p-4 sm:p-6">
                    <div>
                        <h2 id="filter-laporan" className="text-lg font-extrabold">Filter Laporan</h2>
                        <p className="mt-1 text-xs text-emerald-950/75">Kosongkan bulan untuk melihat semua periode. Jenis dan status berlaku untuk riwayat iuran.</p>
                    </div>
                    <form onSubmit={terapkanFilter} className="grid min-w-0 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                        <label className="grid min-w-0 gap-1.5 text-xs font-bold text-emerald-950/80">
                            Bulan
                            <input
                                type="month"
                                value={form.data.bulan}
                                onChange={(event) => form.setData('bulan', event.target.value)}
                                className="h-11 w-full min-w-0 rounded-xl border border-emerald-950/20 bg-white px-3 text-sm font-semibold text-emerald-950 focus:border-emerald-700 focus:outline focus:outline-2 focus:outline-emerald-700/20"
                            />
                        </label>
                        <Pilihan label="Jenis iuran" value={form.data.jenis} onChange={(nilai) => form.setData('jenis', nilai)}>
                            {Object.entries(opsi_jenis).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
                        </Pilihan>
                        <Pilihan label="Status pembayaran" value={form.data.status} onChange={(nilai) => form.setData('status', nilai)}>
                            {Object.entries(opsi_status).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
                        </Pilihan>
                        <div className="flex flex-wrap gap-2">
                            <button type="submit" disabled={form.processing} className="min-h-11 flex-1 rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-950 disabled:opacity-50">
                                {form.processing ? 'Memuat…' : 'Terapkan filter'}
                            </button>
                            {(filterAktif || form.isDirty) && (
                                <Link href="/warga/laporan" preserveScroll className="inline-flex min-h-11 items-center rounded-full border border-emerald-950/20 px-4 text-sm font-bold text-emerald-700 hover:bg-emerald-700/5">Hapus filter</Link>
                            )}
                        </div>
                        {Object.keys(form.errors).length > 0 && (
                            <ul role="alert" className="grid gap-1 text-sm font-medium text-emerald-950 sm:col-span-full">
                                {Object.entries(form.errors).map(([field, message]) => <li key={field}>{message}</li>)}
                            </ul>
                        )}
                    </form>
                    <p className="text-xs text-emerald-950/75">
                        {filterAktif ? [label_filter.periode, label_filter.jenis, label_filter.status].join(' · ') + '. ' : ''}
                        Unduhan dan cetak mengikuti filter yang sudah diterapkan.
                    </p>
                </section>

                {/* ═══ STATISTIK RINGKASAN (HIJAU = LUNAS, MERAH = BELUM BAYAR) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5"
                >
                    {/* Total Dibayar -> Hijau */}
                    <motion.div
                        variants={fadeUpApple}
                        whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                        className="bg-emerald-50/70 rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-200 transition-all duration-200"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-[11px] text-emerald-800 font-bold uppercase tracking-widest">Total Dibayar</p>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                        </div>
                        <p className="text-xl md:text-2xl font-extrabold text-emerald-700 tracking-tight tabular-nums">
                            {rupiah(statistik.total_lunas_kk)}
                        </p>
                        <p className="text-[11px] text-emerald-700/80 mt-1 font-semibold">Sudah lunas dibayar</p>
                    </motion.div>

                    {/* Tunggakan / Belum Bayar -> Merah */}
                    <motion.div
                        variants={fadeUpApple}
                        whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                        className={`rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-lg transition-all duration-200 border ${
                            hasTunggakan
                                ? 'bg-red-50/80 border-red-200 hover:shadow-red-950/5'
                                : 'bg-white border-emerald-950/10 hover:shadow-emerald-950/5'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className={`text-[11px] font-bold uppercase tracking-widest ${hasTunggakan ? 'text-red-700' : 'text-emerald-950/60'}`}>
                                Belum Bayar
                            </p>
                            <span className={`w-2.5 h-2.5 rounded-full ${hasTunggakan ? 'bg-red-600' : 'bg-emerald-600'}`} />
                        </div>
                        <p className={`text-xl md:text-2xl font-extrabold tracking-tight tabular-nums ${hasTunggakan ? 'text-red-700' : 'text-emerald-700'}`}>
                            {rupiah(statistik.total_belum_kk)}
                        </p>
                        <p className={`text-[11px] mt-1 font-semibold ${hasTunggakan ? 'text-red-700/80' : 'text-emerald-700/80'}`}>
                            {filterAktif ? 'Berdasarkan filter laporan' : hasTunggakan ? 'Segera selesaikan tagihan' : 'Tidak ada tunggakan'}
                        </p>
                    </motion.div>

                    {/* Sampah Disetor -> Hijau Gelap & Putih */}
                    <motion.div
                        variants={fadeUpApple}
                        whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                        className="bg-white rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 transition-shadow duration-200"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-widest">Sampah Disetor</p>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-950" />
                        </div>
                        <p className="text-xl md:text-2xl font-extrabold text-emerald-950 tracking-tight tabular-nums">
                            {statistik.total_sampah_kg || 0} Kg
                        </p>
                        <p className="text-[11px] text-emerald-950/55 mt-1 font-medium">Total timbangan</p>
                    </motion.div>

                    {/* Total Poin -> Hijau */}
                    <motion.div
                        variants={fadeUpApple}
                        whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                        className="bg-white rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 transition-shadow duration-200"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-widest">Total Poin</p>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                        </div>
                        <p className="text-xl md:text-2xl font-extrabold text-emerald-700 tracking-tight tabular-nums">
                            {statistik.total_poin_kk || 0} Poin
                        </p>
                        <p className="text-[11px] text-emerald-950/55 mt-1 font-medium">Poin terkumpul</p>
                    </motion.div>
                </motion.div>

                {/* ═══ TABEL RIWAYAT IURAN ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                            <div>
                                <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                    Riwayat Pembayaran Iuran
                                </h2>
                                <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                    Menampilkan maksimal 30 transaksi terakhir keluarga Anda.
                                </p>
                            </div>
                        </div>

                        {/* Legenda Warna Status + Jumlah Transaksi */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                                Hijau = Sudah Bayar
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-700 bg-red-50 border border-red-300 px-3 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-red-600" />
                                Merah = Belum Bayar
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-950 bg-white border border-emerald-950/15 px-3.5 py-1 rounded-full">
                                {iuran_kk.length} Transaksi
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table role="table" className="opbm-tabel-kartu w-full min-w-[700px]">
                            <thead role="rowgroup" className="bg-emerald-50/60 border-b border-emerald-950/10">
                                <tr role="row">
                                    <th role="columnheader" className="text-left px-6 md:px-8 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Jenis
                                    </th>
                                    <th role="columnheader" className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Periode
                                    </th>
                                    <th role="columnheader" className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Metode
                                    </th>
                                    <th role="columnheader" className="text-right px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Nominal
                                    </th>
                                    <th role="columnheader" className="text-center px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Status
                                    </th>
                                    <th role="columnheader" className="text-left px-6 md:px-8 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Tgl Bayar
                                    </th>
                                </tr>
                            </thead>
                            <tbody role="rowgroup" className="divide-y divide-emerald-950/10">
                                {iuran_kk.length === 0 ? (
                                    <tr role="row">
                                        <td role="cell" colSpan="6" className="text-center py-12 text-emerald-950/60 text-sm font-medium">
                                            {filterAktif ? 'Tidak ada iuran yang sesuai dengan filter.' : 'Belum ada riwayat pembayaran iuran.'}
                                        </td>
                                    </tr>
                                ) : (
                                    iuran_kk.map((item) => {
                                        const sc = statusConfig(item.status);
                                        return (
                                            <tr role="row" key={item.id} className={`transition-colors ${sc.rowBg}`}>
                                                <td role="cell" data-kolom="Jenis" className={`px-6 md:px-8 py-4 ${sc.accentBar}`}>
                                                    <span className="font-bold text-emerald-950 text-sm">{item.nama_lengkap}</span>
                                                </td>
                                                <td role="cell" data-kolom="Periode" className="px-6 py-4 text-sm font-semibold text-emerald-950/75">
                                                    {item.bulan_label}
                                                </td>
                                                <td role="cell" data-kolom="Metode" className="px-6 py-4">
                                                    <span className="text-[11px] font-bold bg-white border border-emerald-950/10 text-emerald-950 px-3 py-1 rounded-full uppercase tracking-wider">
                                                        {item.metode || '-'}
                                                    </span>
                                                </td>
                                                <td role="cell" data-kolom="Nominal" className={`px-6 py-4 text-right font-extrabold whitespace-nowrap tabular-nums ${sc.nominalText}`}>
                                                    {rupiah(item.jumlah)}
                                                </td>
                                                <td role="cell" data-kolom="Status" className="px-6 py-4 text-center">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-bold border whitespace-nowrap ${sc.badgeBg} ${sc.badgeText} ${sc.badgeBorder}`}
                                                    >
                                                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                        {sc.label}
                                                    </span>
                                                </td>
                                                <td role="cell" data-kolom="Tgl Bayar" className="px-6 md:px-8 py-4 text-sm text-emerald-950/70 whitespace-nowrap tabular-nums">
                                                    {item.tgl_bayar || '-'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* ═══ TABEL RIWAYAT SETORAN SAMPAH ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                            <span className="w-1.5 h-10 bg-emerald-950 rounded-full shrink-0" />
                            <div>
                                <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                    Riwayat Setoran Sampah
                                </h2>
                                <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                    Menampilkan maksimal 30 setoran sampah terakhir dari keluarga Anda.
                                </p>
                            </div>
                        </div>
                        <span className="self-start sm:self-center text-[11px] font-bold uppercase tracking-widest text-white bg-emerald-950 px-3.5 py-1.5 rounded-full">
                            {setoran_kk.length} Setoran
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table role="table" className="opbm-tabel-kartu w-full min-w-[600px]">
                            <thead role="rowgroup" className="bg-emerald-50/60 border-b border-emerald-950/10">
                                <tr role="row">
                                    <th role="columnheader" className="text-left px-6 md:px-8 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Tanggal
                                    </th>
                                    <th role="columnheader" className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Penyetor
                                    </th>
                                    <th role="columnheader" className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Jenis
                                    </th>
                                    <th role="columnheader" className="text-right px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Berat (Kg)
                                    </th>
                                    <th role="columnheader" className="text-right px-6 md:px-8 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Poin
                                    </th>
                                </tr>
                            </thead>
                            <tbody role="rowgroup" className="divide-y divide-emerald-950/10">
                                {setoran_kk.length === 0 ? (
                                    <tr role="row">
                                        <td role="cell" colSpan="5" className="text-center py-12 text-emerald-950/60 text-sm font-medium">
                                            {filters.bulan ? 'Tidak ada setoran sampah pada bulan ini.' : 'Belum ada riwayat setoran sampah.'}
                                        </td>
                                    </tr>
                                ) : (
                                    setoran_kk.map((s) => (
                                        <tr role="row" key={s.id} className="hover:bg-emerald-50/40 transition-colors">
                                            <td role="cell" data-kolom="Tanggal" className="px-6 md:px-8 py-4 text-sm font-semibold text-emerald-950/75 tabular-nums">
                                                {s.tgl_setor}
                                            </td>
                                            <td role="cell" data-kolom="Penyetor" className="px-6 py-4 font-bold text-emerald-950 text-sm">
                                                {s.nama_penyetor}
                                            </td>
                                            <td role="cell" data-kolom="Jenis" className="px-6 py-4">
                                                <span className="text-[11px] font-bold bg-emerald-50 border border-emerald-950/10 text-emerald-950 px-3 py-1 rounded-full uppercase tracking-wider">
                                                    {s.jenis}
                                                </span>
                                            </td>
                                            <td role="cell" data-kolom="Berat (Kg)" className="px-6 py-4 text-right font-extrabold text-emerald-950 tabular-nums">
                                                {s.berat_kg} Kg
                                            </td>
                                            <td role="cell" data-kolom="Poin" className="px-6 md:px-8 py-4 text-right font-extrabold text-emerald-700 tabular-nums">
                                                +{s.poin}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

            </div>
        </>
    );
}

WargaLaporanIndex.layout = (page) => <AppLayout title="Laporan Pribadi">{page}</AppLayout>;
