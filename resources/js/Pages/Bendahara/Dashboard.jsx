import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';

export default function BendaharaDashboard({
    statistik = {},
    grafik_iuran = [],
    tagihan_belum_lunas = [],
    bulan_label = '',
}) {
    const { auth } = usePage().props;
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const [waktu, setWaktu] = useState(new Date());
    const [searchKk, setSearchKk] = useState('');
    const [tipeFilter, setTipeFilter] = useState('ALL'); // ALL | KK | KOS | USAHA

    useEffect(() => {
        const t = setInterval(() => setWaktu(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    const waktuJambi = useMemo(
        () => new Date(waktu.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })),
        [waktu]
    );

    const jam = waktuJambi.getHours();
    let sapaan = 'Selamat Malam';
    if (jam >= 4 && jam < 11) sapaan = 'Selamat Pagi';
    else if (jam >= 11 && jam < 15) sapaan = 'Selamat Siang';
    else if (jam >= 15 && jam < 18) sapaan = 'Selamat Sore';

    const tanggal = waktu.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    });

    const jamLengkap = waktu
        .toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'Asia/Jakarta',
        })
        .replace(/\./g, ':');

    const getKategoriTipe = (kk) => {
        const raw = String(kk.tipe || kk.tipe_keluarga || '').toUpperCase().trim();
        if (
            raw.includes('USAHA') ||
            raw.includes('UMKM') ||
            raw.includes('TOKO') ||
            raw.includes('WARUNG')
        ) {
            return 'USAHA';
        }
        if (raw.includes('KOS')) {
            return 'KOS';
        }
        return 'KK';
    };

    const formatBadgeTipe = (kk) => {
        if (kk.tipe) return kk.tipe;
        const kat = getKategoriTipe(kk);
        if (kat === 'USAHA') return 'Usaha';
        if (kat === 'KOS') return 'Kos';
        return 'Biasa';
    };

    const filteredTunggakan = useMemo(() => {
        const q = searchKk.trim().toLowerCase();
        return tagihan_belum_lunas.filter((kk) => {
            const kat = getKategoriTipe(kk);
            if (tipeFilter !== 'ALL' && kat !== tipeFilter) return false;
            if (!q) return true;
            return (
                (kk.nama_kk || '').toLowerCase().includes(q) ||
                (kk.nik_kk || '').toLowerCase().includes(q) ||
                (kk.tipe || '').toLowerCase().includes(q)
            );
        });
    }, [tagihan_belum_lunas, searchKk, tipeFilter]);

    const totalNominalTunggakan = useMemo(
        () => tagihan_belum_lunas.reduce((acc, item) => acc + Number(item.nominal || 0), 0),
        [tagihan_belum_lunas]
    );

    const maxIuran = Math.max(...grafik_iuran.map((g) => Number(g.total) || 0), 1);

    return (
        <>
            <Head title="Dashboard RT" />
            <div className="space-y-6 pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER SAPAAN & WAKTU (HIJAU GELAP MEWAH) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                                <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-emerald-200">
                                    Bendahara RT • {bulan_label || 'Periode Aktif'}
                                </span>
                                <span className="bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-emerald-100 font-mono tabular-nums">
                                    {tanggal} • {jamLengkap} WIB
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                {sapaan},{' '}
                                <span className="text-emerald-300 capitalize">
                                    {auth?.user?.nama || 'Bendahara'}
                                </span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Ringkasan iuran masuk, tunggakan warga, dan kas RT pada {bulan_label || 'periode aktif'}.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                                href="/bendahara/iuran/create"
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors"
                            >
                                + Buat Tagihan
                            </Link>
                            <Link
                                href="/bendahara/setoran"
                                className="bg-white text-emerald-950 hover:bg-emerald-50 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors"
                            >
                                Konfirmasi Bayar
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ═══ 4 KOTAK STATISTIK UTAMA ═══ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-3xl p-5 md:p-6 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                            Total Kepala Keluarga
                        </p>
                        <p className="text-3xl font-black text-emerald-950 tabular-nums">
                            {statistik.total_kk || 0}
                        </p>
                        <p className="text-xs text-emerald-950/60 font-medium mt-1.5">
                            KK, Kos &amp; Usaha Aktif
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 md:p-6 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                            Total Jiwa Warga
                        </p>
                        <p className="text-3xl font-black text-emerald-950 tabular-nums">
                            {statistik.total_warga || 0}
                        </p>
                        <p className="text-xs text-emerald-950/60 font-medium mt-1.5">
                            Warga Terdaftar di RT
                        </p>
                    </div>

                    <div className="bg-emerald-50/75 rounded-3xl p-5 md:p-6 border border-emerald-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                                Iuran Terkumpul
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                Masuk
                            </span>
                        </div>
                        <p className="text-2xl md:text-3xl font-black text-emerald-700 tabular-nums">
                            {rupiah(statistik.iuran_bulan_ini)}
                        </p>
                        <p className="text-xs text-emerald-900/70 font-medium mt-1.5">
                            Masuk pada {bulan_label || 'bulan ini'}
                        </p>
                    </div>

                    <Link
                        href="/bendahara/iuran"
                        className={`block rounded-3xl p-5 md:p-6 border shadow-xs transition-colors ${
                            Number(statistik.jumlah_menunggak) > 0
                                ? 'bg-rose-50/75 border-rose-200 hover:bg-rose-50'
                                : 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                                className={`text-[11px] font-bold uppercase tracking-wider ${
                                    Number(statistik.jumlah_menunggak) > 0 ? 'text-rose-900' : 'text-emerald-800'
                                }`}
                            >
                                Belum Bayar
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 text-[10px] font-bold bg-white px-2 py-0.5 rounded-full border ${
                                    Number(statistik.jumlah_menunggak) > 0
                                        ? 'text-rose-900 border-rose-200'
                                        : 'text-emerald-700 border-emerald-200'
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        Number(statistik.jumlah_menunggak) > 0 ? 'bg-rose-800' : 'bg-emerald-600'
                                    }`}
                                />
                                {Number(statistik.jumlah_menunggak) > 0 ? 'Tunggakan' : 'Lunas'}
                            </span>
                        </div>
                        <p
                            className={`text-3xl font-black tabular-nums ${
                                Number(statistik.jumlah_menunggak) > 0 ? 'text-rose-900' : 'text-emerald-700'
                            }`}
                        >
                            {statistik.jumlah_menunggak || 0}
                        </p>
                        <p
                            className={`text-xs font-medium mt-1.5 ${
                                Number(statistik.jumlah_menunggak) > 0 ? 'text-rose-950/70' : 'text-emerald-900/70'
                            }`}
                        >
                            {Number(statistik.jumlah_menunggak) > 0
                                ? `Total ${rupiah(totalNominalTunggakan)}`
                                : 'Semua tagihan lunas'}
                        </p>
                    </Link>
                </div>

                {/* ═══ GRID TENGAH: TABEL TUNGGAKAN & GRAFIK TREN IURAN ═══ */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

                    {/* Daftar Tunggakan Warga (2 Kolom) */}
                    <div className="xl:col-span-2 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                    Daftar Tunggakan Warga
                                </h2>
                                <p className="text-xs text-emerald-950/60 mt-0.5">
                                    Warga &amp; unit usaha dengan tagihan belum terbayar
                                </p>
                            </div>
                            <Link
                                href="/bendahara/iuran"
                                className="text-xs font-extrabold text-emerald-700 hover:text-emerald-950 bg-white border border-emerald-950/10 px-4 py-2 rounded-full transition-colors self-start sm:self-auto"
                            >
                                Lihat Semua
                            </Link>
                        </div>

                        {/* Bar Pencarian & Filter Tipe */}
                        <div className="px-6 py-3.5 border-b border-emerald-950/10 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                            <input
                                type="text"
                                value={searchKk}
                                onChange={(e) => setSearchKk(e.target.value)}
                                placeholder="Cari nama KK, usaha, atau NIK..."
                                className="flex-1 bg-emerald-50/40 border border-emerald-950/15 focus:border-emerald-600 focus:bg-white rounded-full px-4 py-2 text-xs md:text-sm font-medium text-emerald-950 placeholder-emerald-950/45 outline-none transition-colors"
                            />

                            <div className="inline-flex rounded-full bg-emerald-50/60 p-1 border border-emerald-950/10 self-start sm:self-auto flex-wrap">
                                {[
                                    { key: 'ALL', label: 'Semua' },
                                    { key: 'KK', label: 'KK' },
                                    { key: 'KOS', label: 'Kos' },
                                    { key: 'USAHA', label: 'Usaha' },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setTipeFilter(tab.key)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                            tipeFilter === tab.key
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-emerald-950/75 hover:text-emerald-950'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tampilan Desktop */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                    <tr>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                            Nama KK / Usaha
                                        </th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                            Tipe
                                        </th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-right">
                                            Total Tunggakan
                                        </th>
                                        <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-center">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {filteredTunggakan.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-10 text-emerald-700 font-bold text-sm">
                                                {tagihan_belum_lunas.length === 0
                                                    ? 'Semua warga pada periode ini sudah lunas.'
                                                    : 'Tidak ada data tunggakan yang sesuai dengan filter.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTunggakan.map((kk) => (
                                            <tr
                                                key={kk.id}
                                                className="bg-rose-50/45 hover:bg-rose-50/80 transition-colors"
                                            >
                                                <td className="px-6 py-4 border-l-4 border-l-rose-800">
                                                    <p className="font-bold text-emerald-950">{kk.nama_kk}</p>
                                                    <p className="text-xs text-emerald-950/60 font-mono mt-0.5 tabular-nums">
                                                        {kk.nik_kk}
                                                    </p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white text-emerald-950 border border-emerald-950/15">
                                                        {formatBadgeTipe(kk)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right font-extrabold text-rose-900 font-mono tabular-nums">
                                                    {rupiah(kk.nominal)}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <Link
                                                        href="/bendahara/iuran"
                                                        className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-full font-bold text-xs transition-colors"
                                                    >
                                                        Bayar
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Tampilan Mobile */}
                        <div className="md:hidden divide-y divide-emerald-950/10">
                            {filteredTunggakan.length === 0 ? (
                                <div className="text-center py-8 text-emerald-700 font-bold text-sm px-4">
                                    {tagihan_belum_lunas.length === 0
                                        ? 'Semua warga pada periode ini sudah lunas.'
                                        : 'Tidak ada data tunggakan yang cocok.'}
                                </div>
                            ) : (
                                filteredTunggakan.map((kk) => (
                                    <div key={kk.id} className="p-4 space-y-3 bg-rose-50/45 border-l-4 border-l-rose-800">
                                        <div className="flex justify-between items-start gap-2">
                                            <div>
                                                <p className="font-bold text-emerald-950 text-sm">{kk.nama_kk}</p>
                                                <p className="text-[11px] text-emerald-950/60 font-mono mt-0.5">
                                                    {kk.nik_kk} • {formatBadgeTipe(kk)}
                                                </p>
                                            </div>
                                            <span className="font-extrabold text-rose-900 font-mono text-sm tabular-nums">
                                                {rupiah(kk.nominal)}
                                            </span>
                                        </div>
                                        <Link
                                            href="/bendahara/iuran"
                                            className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-full font-bold text-xs transition-colors"
                                        >
                                            Catat Pembayaran
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Grafik Tren Iuran 6 Bulan (1 Kolom) */}
                    <div className="xl:col-span-1 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden flex flex-col">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                    Tren Iuran (6 Bulan)
                                </h2>
                                <p className="text-xs text-emerald-950/60 mt-0.5">
                                    Iuran warga yang sudah masuk
                                </p>
                            </div>
                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                                Masuk
                            </span>
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-end">
                            <div className="flex items-end justify-between gap-2 h-52">
                                {grafik_iuran.map((g, i) => {
                                    const tinggi = maxIuran > 0 ? (Number(g.total) / maxIuran) * 100 : 0;
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative h-full">
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 bg-emerald-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg whitespace-nowrap z-10 pointer-events-none">
                                                {rupiah(g.total)}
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

                {/* ═══ QUICK ACTIONS ═══ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Link
                        href="/bendahara/iuran/create"
                        className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs hover:border-emerald-600/40 hover:bg-emerald-50/30 transition-colors flex items-center justify-between gap-3"
                    >
                        <div>
                            <p className="font-extrabold text-emerald-950 text-sm">Buat Tagihan</p>
                            <p className="text-xs text-emerald-950/60 mt-0.5">Manual atau massal bulanan</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                            Tagihan
                        </span>
                    </Link>

                    <Link
                        href="/bendahara/setoran"
                        className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs hover:border-emerald-600/40 hover:bg-emerald-50/30 transition-colors flex items-center justify-between gap-3"
                    >
                        <div>
                            <p className="font-extrabold text-emerald-950 text-sm">Konfirmasi Bayar</p>
                            <p className="text-xs text-emerald-950/60 mt-0.5">Verifikasi pembayaran warga</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                            Cek
                        </span>
                    </Link>

                    <Link
                        href="/bendahara/setor-paguyuban"
                        className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs hover:border-emerald-600/40 hover:bg-emerald-50/30 transition-colors flex items-center justify-between gap-3"
                    >
                        <div>
                            <p className="font-extrabold text-emerald-950 text-sm">Setor Pusat</p>
                            <p className="text-xs text-emerald-950/60 mt-0.5">Kirim setoran kas ke paguyuban</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-950/15 px-3 py-1 rounded-full shrink-0">
                            Setor
                        </span>
                    </Link>

                    <Link
                        href="/bendahara/keluarga"
                        className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs hover:border-emerald-600/40 hover:bg-emerald-50/30 transition-colors flex items-center justify-between gap-3"
                    >
                        <div>
                            <p className="font-extrabold text-emerald-950 text-sm">Data Warga</p>
                            <p className="text-xs text-emerald-950/60 mt-0.5">Kelola KK, Kos &amp; Usaha</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-950/15 px-3 py-1 rounded-full shrink-0">
                            Warga
                        </span>
                    </Link>
                </div>

            </div>
        </>
    );
}

BendaharaDashboard.layout = (page) => <AppLayout title="Dashboard RT">{page}</AppLayout>;