import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';

export default function AdminDashboard({
    statistik = {},
    status_setoran = [],
    menunggu_konfirmasi = 0,
    grafik_kas = [],
    aktivitas = [],
    bulan_label = '',
}) {
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    const [waktu, setWaktu] = useState(new Date());
    const [filterSetoran, setFilterSetoran] = useState('ALL'); // ALL | MASUK | BELUM
    const [sideTab, setSideTab] = useState('TOP_RT'); // TOP_RT | AKTIVITAS

    useEffect(() => {
        const t = setInterval(() => setWaktu(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    const tanggal = waktu.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const jam = waktu
        .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        .replace(/\./g, ':');

    const isRtMasuk = (rt) => rt.status_setoran === 'DITERIMA' || Number(rt.total_disetor) > 0;

    const rtSudahMasukList = useMemo(
        () => status_setoran.filter((rt) => isRtMasuk(rt)),
        [status_setoran]
    );

    const rtBelumMasukList = useMemo(
        () => status_setoran.filter((rt) => !isRtMasuk(rt)),
        [status_setoran]
    );

    const filteredSetoran = useMemo(() => {
        if (filterSetoran === 'MASUK') return rtSudahMasukList;
        if (filterSetoran === 'BELUM') return rtBelumMasukList;
        return status_setoran;
    }, [filterSetoran, rtSudahMasukList, rtBelumMasukList, status_setoran]);

    const maxKas = Math.max(...grafik_kas.map((g) => Number(g.kas) || 0), 1);

    const topRt = useMemo(
        () =>
            [...status_setoran]
                .sort((a, b) => Number(b.total_disetor) - Number(a.total_disetor))
                .slice(0, 3),
        [status_setoran]
    );

    return (
        <>
            <Head title="Dashboard Paguyuban" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER (HIJAU GELAP MEWAH + KARTU KAS MASUK) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-9 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                                <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-emerald-100">
                                    {tanggal}
                                </span>
                                <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-emerald-100 font-mono">
                                    {jam} WIB
                                </span>
                            </div>

                            <div>
                                <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                    Dashboard <span className="text-emerald-300">Paguyuban</span>
                                </h1>
                                <p className="text-sm text-white/80 mt-1">
                                    Sistem Informasi Operasional OPBM • Periode {bulan_label}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                <Link
                                    href="/admin/setoran"
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-full text-xs font-extrabold transition-colors"
                                >
                                    Cek Setoran ({menunggu_konfirmasi})
                                </Link>
                                <Link
                                    href="/admin/rt"
                                    className="bg-white/10 hover:bg-white/15 text-white border border-white/15 px-4 py-2 rounded-full text-xs font-bold transition-colors"
                                >
                                    Kelola RT
                                </Link>
                                <Link
                                    href="/admin/laporan"
                                    className="bg-white/10 hover:bg-white/15 text-white border border-white/15 px-4 py-2 rounded-full text-xs font-bold transition-colors"
                                >
                                    Laporan
                                </Link>
                            </div>
                        </div>

                        {/* Kotak Kas Sudah Masuk */}
                        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/20 min-w-[260px] shadow-xl">
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[11px] text-emerald-200 uppercase tracking-widest font-bold">
                                    Kas Sudah Masuk
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    Masuk
                                </span>
                            </div>
                            <p className="text-3xl md:text-4xl font-black text-white tracking-tight tabular-nums">
                                {rupiah(statistik.kas_total)}
                            </p>
                            <div className="mt-4 pt-3.5 border-t border-white/10 flex justify-between items-center text-xs">
                                <span className="text-emerald-200 font-medium">Masuk bulan ini:</span>
                                <span className="font-bold text-emerald-200 bg-emerald-950/60 border border-white/10 px-3 py-1 rounded-lg tabular-nums">
                                    {rupiah(statistik.kas_bulan_ini)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ 4 RINGKASAN UTAMA (PEMBEDA WARNA SUDAH MASUK VS BELUM MASUK) ═══ */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryBox
                        label="RT Sudah Masuk"
                        value={rtSudahMasukList.length}
                        sub={`Dari ${statistik.total_rt || 0} RT terdaftar`}
                        tone="masuk"
                    />
                    <SummaryBox
                        label="RT Belum Masuk"
                        value={rtBelumMasukList.length}
                        sub="Menunggu setoran masuk"
                        tone="belum"
                    />
                    <SummaryBox
                        label="Total KK & Warga"
                        value={statistik.total_keluarga || 0}
                        sub={`${statistik.total_warga || 0} jiwa terdaftar`}
                        tone="light"
                    />
                    <Link href="/admin/setoran" className="block group">
                        <SummaryBox
                            label="Menunggu Konfirmasi"
                            value={menunggu_konfirmasi}
                            sub="Klik untuk verifikasi setoran"
                            tone={menunggu_konfirmasi > 0 ? 'dark' : 'masuk'}
                        />
                    </Link>
                </div>

                {/* ═══ KONTEN UTAMA (2 KOLOM: TABEL & GRAFIK DI KIRI, PANEL SAMPING DI KANAN) ═══ */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

                    {/* KIRI (2 Kolom) */}
                    <div className="xl:col-span-2 space-y-6">

                        {/* Tabel Bayaran / Setoran Per RT dengan Filter Cepat */}
                        <div className="bg-white rounded-3xl border border-emerald-950/10 shadow-xs overflow-hidden">
                            <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                        Status Setoran Per RT
                                    </h2>
                                    <p className="text-xs text-emerald-950/65 mt-0.5">
                                        Hijau = Sudah Masuk • Merah Kalem = Belum Masuk ({bulan_label})
                                    </p>
                                </div>

                                <div className="inline-flex rounded-full bg-white p-1 border border-emerald-950/10 self-start sm:self-auto">
                                    <FilterPill
                                        active={filterSetoran === 'ALL'}
                                        activeClass="bg-emerald-950 text-white"
                                        inactiveClass="text-emerald-950/75 hover:text-emerald-950"
                                        onClick={() => setFilterSetoran('ALL')}
                                    >
                                        Semua ({status_setoran.length})
                                    </FilterPill>
                                    <FilterPill
                                        active={filterSetoran === 'MASUK'}
                                        activeClass="bg-emerald-600 text-white"
                                        inactiveClass="text-emerald-700 hover:bg-emerald-50"
                                        onClick={() => setFilterSetoran('MASUK')}
                                    >
                                        Sudah Masuk ({rtSudahMasukList.length})
                                    </FilterPill>
                                    <FilterPill
                                        active={filterSetoran === 'BELUM'}
                                        activeClass="bg-rose-900 text-white"
                                        inactiveClass="text-rose-900 hover:bg-rose-50"
                                        onClick={() => setFilterSetoran('BELUM')}
                                    >
                                        Belum Masuk ({rtBelumMasukList.length})
                                    </FilterPill>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left min-w-[580px]">
                                    <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                        <tr>
                                            <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">
                                                Nama RT
                                            </th>
                                            <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-right">
                                                Target
                                            </th>
                                            <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-right">
                                                Bayaran Masuk
                                            </th>
                                            <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-emerald-950/10">
                                        {filteredSetoran.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-10 text-center text-sm text-emerald-950/60">
                                                    Tidak ada data RT untuk filter yang dipilih.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredSetoran.map((rt) => {
                                                const masuk = isRtMasuk(rt);
                                                return (
                                                    <tr
                                                        key={rt.id}
                                                        className={`transition-colors ${
                                                            masuk
                                                                ? 'bg-emerald-50/35 hover:bg-emerald-50/70'
                                                                : 'bg-rose-50/55 hover:bg-rose-50/90'
                                                        }`}
                                                    >
                                                        <td
                                                            className={`px-6 py-4 border-l-4 ${
                                                                masuk ? 'border-l-emerald-600' : 'border-l-rose-800'
                                                            }`}
                                                        >
                                                            <Link
                                                                href={`/admin/rt/${rt.id}`}
                                                                className="font-bold text-emerald-950 hover:text-emerald-700 transition-colors"
                                                            >
                                                                {rt.nama_rt}
                                                            </Link>
                                                        </td>
                                                        <td className="px-6 py-4 text-right text-emerald-950/65 font-mono text-xs tabular-nums">
                                                            {rupiah(rt.target)}
                                                        </td>
                                                        <td
                                                            className={`px-6 py-4 text-right font-extrabold font-mono text-xs tabular-nums ${
                                                                masuk ? 'text-emerald-700' : 'text-rose-900'
                                                            }`}
                                                        >
                                                            {rupiah(rt.total_disetor)}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <MasukBadge masuk={masuk} status={rt.status_setoran} />
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Grafik Tren Kas 6 Bulan Terakhir */}
                        <div className="bg-white rounded-3xl border border-emerald-950/10 shadow-xs overflow-hidden">
                            <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                        Tren Kas 6 Bulan Terakhir
                                    </h2>
                                    <p className="text-xs text-emerald-950/60 mt-0.5">
                                        Penerimaan setoran yang sudah masuk dari seluruh RT
                                    </p>
                                </div>
                                <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                                    Sudah Masuk
                                </span>
                            </div>

                            <div className="p-6">
                                <div className="flex items-end justify-between gap-2 md:gap-4 h-52">
                                    {grafik_kas.map((g, i) => {
                                        const tinggi = maxKas > 0 ? (Number(g.kas) / maxKas) * 100 : 0;
                                        return (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative h-full">
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 bg-emerald-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg whitespace-nowrap z-10 pointer-events-none">
                                                    {rupiah(g.kas)}
                                                </div>
                                                <div className="w-full bg-emerald-50/80 border border-emerald-950/10 rounded-t-xl overflow-hidden flex-1 flex items-end">
                                                    <div
                                                        className="w-full bg-emerald-600 group-hover:bg-emerald-700 rounded-t-xl transition-colors duration-200"
                                                        style={{ height: `${Math.max(tinggi, 6)}%` }}
                                                    />
                                                </div>
                                                <p className="text-[11px] font-bold text-emerald-950/70 uppercase">
                                                    {g.bulan}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* KANAN (1 Kolom): Panel Ringkas Ber-Tab (Top 3 RT & Aktivitas) */}
                    <div className="xl:col-span-1 bg-white rounded-3xl border border-emerald-950/10 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 bg-emerald-950 text-white flex items-center justify-between gap-2">
                            <div className="inline-flex rounded-full bg-white/10 p-1">
                                <button
                                    type="button"
                                    onClick={() => setSideTab('TOP_RT')}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                        sideTab === 'TOP_RT' ? 'bg-emerald-600 text-white' : 'text-emerald-100 hover:text-white'
                                    }`}
                                >
                                    Top 3 RT
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSideTab('AKTIVITAS')}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                        sideTab === 'AKTIVITAS' ? 'bg-emerald-600 text-white' : 'text-emerald-100 hover:text-white'
                                    }`}
                                >
                                    Aktivitas ({aktivitas.length})
                                </button>
                            </div>
                        </div>

                        <div className="p-5">
                            {sideTab === 'TOP_RT' ? (
                                <div className="space-y-3">
                                    {topRt.length === 0 ? (
                                        <p className="text-center text-emerald-950/60 text-sm py-8">
                                            Belum ada data setoran RT.
                                        </p>
                                    ) : (
                                        topRt.map((rt, idx) => (
                                            <div
                                                key={rt.id}
                                                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span
                                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                                            idx === 0
                                                                ? 'bg-emerald-600 text-white'
                                                                : 'bg-white text-emerald-950 border border-emerald-950/15'
                                                        }`}
                                                    >
                                                        {idx + 1}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-emerald-950 text-sm truncate">
                                                            {rt.nama_rt}
                                                        </p>
                                                        <p className="text-xs font-bold text-emerald-700 font-mono tabular-nums">
                                                            Masuk: {rupiah(rt.total_disetor)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                                                    Masuk
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                                    {aktivitas.length === 0 ? (
                                        <p className="text-center text-emerald-950/60 text-sm py-8">
                                            Belum ada aktivitas terbaru.
                                        </p>
                                    ) : (
                                        aktivitas.map((a, i) => (
                                            <div
                                                key={i}
                                                className="border-l-2 border-emerald-600 pl-3.5 py-0.5"
                                            >
                                                <p className="text-sm font-bold text-emerald-950 leading-snug">
                                                    {a.judul}
                                                </p>
                                                <p className="text-xs text-emerald-950/60 mt-1">
                                                    {a.waktu}
                                                </p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                </div>

            </div>
        </>
    );
}

function SummaryBox({ label, value, sub, tone = 'light' }) {
    const styles = {
        masuk: {
            box: 'bg-emerald-50/70 border-emerald-200',
            tag: 'bg-white text-emerald-700 border-emerald-200',
            num: 'text-emerald-700',
        },
        belum: {
            box: 'bg-rose-50/75 border-rose-200',
            tag: 'bg-white text-rose-900 border-rose-200',
            num: 'text-rose-900',
        },
        dark: {
            box: 'bg-emerald-950 text-white border-emerald-900',
            tag: 'bg-white/10 text-emerald-200 border-white/15',
            num: 'text-white',
        },
        light: {
            box: 'bg-white border-emerald-950/10',
            tag: 'bg-emerald-50 text-emerald-950 border-emerald-950/10',
            num: 'text-emerald-950',
        },
    }[tone];

    return (
        <div className={`rounded-3xl p-5 border shadow-xs transition-colors ${styles.box}`}>
            <div className="flex items-center justify-between gap-2 mb-3">
                <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${styles.tag}`}
                >
                    {label}
                </span>
            </div>
            <p className={`text-3xl font-black tracking-tight tabular-nums ${styles.num}`}>
                {value}
            </p>
            <p className={`text-xs mt-1.5 font-medium ${tone === 'dark' ? 'text-white/75' : 'text-emerald-950/60'}`}>
                {sub}
            </p>
        </div>
    );
}

function FilterPill({ active, activeClass, inactiveClass, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active ? activeClass : inactiveClass
            }`}
        >
            {children}
        </button>
    );
}

function MasukBadge({ masuk, status }) {
    if (masuk) {
        return (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Sudah Masuk
            </span>
        );
    }

    if (status === 'MENUNGGU') {
        return (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Menunggu Cek
            </span>
        );
    }

    const label = status === 'DITOLAK' ? 'Ditolak (Belum Masuk)' : 'Belum Masuk';

    return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-900 border border-rose-200 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
            {label}
        </span>
    );
}

AdminDashboard.layout = (page) => <AppLayout title="Dashboard Paguyuban">{page}</AppLayout>;