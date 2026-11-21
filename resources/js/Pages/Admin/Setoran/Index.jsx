import AppLayout from '@/Layouts/AppLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function AdminSetoranIndex({ setorans = [], rts = [], filters = {} }) {
    const { flash } = usePage().props;
    const [bulan, setBulan] = useState(filters.bulan || '');
    const [rtId, setRtId] = useState(filters.rt_id || '');
    const [showTolak, setShowTolak] = useState(null);
    const [catatan, setCatatan] = useState('');
    const [submittingTolak, setSubmittingTolak] = useState(false);

    // State untuk Modal Detail
    const [showDetail, setShowDetail] = useState(null);

    const [waktu, setWaktu] = useState(new Date());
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

    const applyFilter = (e) => {
        if (e) e.preventDefault();
        router.get('/admin/setoran', { bulan, rt_id: rtId }, { preserveState: true, preserveScroll: true });
    };

    const resetFilter = () => {
        setBulan('');
        setRtId('');
        router.get('/admin/setoran', { bulan: '', rt_id: '' }, { preserveState: true, preserveScroll: true });
    };

    const handleTerima = (id) => {
        if (confirm('Yakin terima setoran ini?')) {
            router.post(`/admin/setoran/${id}/terima`, {}, {
                preserveScroll: true,
                onSuccess: () => setShowDetail(null),
            });
        }
    };

    const handleTolak = (e) => {
        e.preventDefault();
        if (!showTolak) return;
        setSubmittingTolak(true);
        router.post(
            `/admin/setoran/${showTolak.id}/tolak`,
            { catatan_paguyuban: catatan },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowTolak(null);
                    setShowDetail(null);
                    setCatatan('');
                    setSubmittingTolak(false);
                },
                onError: () => setSubmittingTolak(false),
            }
        );
    };

    const handleBatalkan = (id) => {
        if (confirm('Batalkan penerimaan setoran ini? Status akan kembali menjadi Menunggu.')) {
            router.post(`/admin/setoran/${id}/batal`, {}, {
                preserveScroll: true,
                onSuccess: () => setShowDetail(null),
            });
        }
    };

    const fmt = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const StatusBadge = ({ status }) => {
        const cfg = {
            DITERIMA: {
                bg: 'bg-emerald-50 border-emerald-200',
                text: 'text-emerald-700',
                dot: 'bg-emerald-600',
                label: 'Diterima',
            },
            MENUNGGU: {
                bg: 'bg-emerald-50/60 border-emerald-950/20',
                text: 'text-emerald-950',
                dot: 'bg-emerald-950',
                label: 'Menunggu',
            },
            DITOLAK: {
                bg: 'bg-emerald-950 border-emerald-950',
                text: 'text-white',
                dot: 'bg-emerald-300',
                label: 'Ditolak',
            },
        }[status] || {
            bg: 'bg-emerald-50 border-emerald-950/15',
            text: 'text-emerald-950/75',
            dot: 'bg-emerald-950/50',
            label: status || '-',
        };

        return (
            <span
                className={`inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full font-bold border whitespace-nowrap ${cfg.bg} ${cfg.text}`}
            >
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
            </span>
        );
    };

    return (
        <>
            <Head title="Konfirmasi Setoran" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-950 font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* ═══ HERO HEADER (HIJAU GELAP MEWAH) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-9 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200 mb-3">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Verifikasi Kas RT
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                                Konfirmasi <span className="text-emerald-300">Setoran RT</span>
                            </h1>
                            <p className="text-white/80 text-sm mt-1.5 font-medium">
                                Cocokkan rincian setoran dari RT dan lakukan verifikasi kas paguyuban.
                            </p>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3.5 border border-white/15 shrink-0">
                            <p className="text-[10px] text-emerald-200 uppercase tracking-widest font-bold">
                                {tanggal}
                            </p>
                            <p className="text-lg font-black text-white font-mono tracking-wider mt-0.5 tabular-nums">
                                {jam} <span className="text-xs text-emerald-300 font-bold">WIB</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* ═══ FILTER ═══ */}
                <form
                    onSubmit={applyFilter}
                    className="bg-white p-5 rounded-3xl shadow-xs border border-emerald-950/10"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-2">
                                Bulan Setoran
                            </label>
                            <input
                                type="month"
                                value={bulan}
                                onChange={(e) => setBulan(e.target.value)}
                                className="w-full border border-emerald-950/15 bg-emerald-50/30 rounded-2xl px-4 py-2.5 text-sm font-semibold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-2">
                                Pilih RT
                            </label>
                            <select
                                value={rtId}
                                onChange={(e) => setRtId(e.target.value)}
                                className="w-full border border-emerald-950/15 bg-emerald-50/30 rounded-2xl px-4 py-2.5 text-sm font-semibold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors"
                            >
                                <option value="">Semua RT</option>
                                {rts.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.nama_rt}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md shadow-emerald-950/10 transition-colors h-[44px] cursor-pointer"
                        >
                            Tampilkan Data
                        </button>

                        <button
                            type="button"
                            onClick={resetFilter}
                            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-950/15 px-6 py-2.5 rounded-full font-bold text-sm transition-colors h-[44px] cursor-pointer"
                        >
                            Reset Filter
                        </button>
                    </div>
                </form>

                {/* ═══ TABEL SETORAN ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/35 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-extrabold text-emerald-950">Daftar Setoran RT</h2>
                            <p className="text-xs text-emerald-950/60 mt-0.5">
                                Total {setorans.length} data setoran ditampilkan
                            </p>
                        </div>
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                <tr>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Nama RT</th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Waktu Setor</th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-right">
                                        Total Disetor
                                    </th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-950/10">
                                {setorans.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-10 text-emerald-950/60 font-medium">
                                            Belum ada data setoran pada periode ini.
                                        </td>
                                    </tr>
                                ) : (
                                    setorans.map((s) => (
                                        <tr
                                            key={s.id}
                                            className={`transition-colors ${
                                                s.status === 'DITERIMA'
                                                    ? 'bg-white hover:bg-emerald-50/40'
                                                    : 'bg-emerald-50/30 hover:bg-emerald-50/60'
                                            }`}
                                        >
                                            <td className="px-6 py-4 font-bold text-emerald-950">{s.rt}</td>
                                            <td className="px-6 py-4 font-medium text-emerald-950/70 font-mono text-xs">
                                                {s.tgl_setor || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right font-extrabold text-emerald-950 font-mono tabular-nums">
                                                {fmt(s.total_disetor)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <StatusBadge status={s.status} />
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="inline-flex items-center justify-center gap-2 flex-wrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowDetail(s)}
                                                        className="bg-emerald-50 text-emerald-950 hover:bg-emerald-100 border border-emerald-950/15 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                    >
                                                        Lihat
                                                    </button>

                                                    {s.status === 'MENUNGGU' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleTerima(s.id)}
                                                                className="bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                            >
                                                                Terima
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setCatatan('');
                                                                    setShowTolak(s);
                                                                }}
                                                                className="bg-emerald-950 text-white hover:bg-emerald-900 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                            >
                                                                Tolak
                                                            </button>
                                                        </>
                                                    )}

                                                    {s.status === 'DITERIMA' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleBatalkan(s.id)}
                                                            className="bg-white text-emerald-950 hover:bg-emerald-50 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors border border-emerald-950/20 cursor-pointer"
                                                        >
                                                            Batalkan
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Tampilan Mobile */}
                    <div className="md:hidden divide-y divide-emerald-950/10">
                        {setorans.length === 0 ? (
                            <div className="text-center py-10 text-emerald-950/60 font-medium text-sm">
                                Belum ada data setoran.
                            </div>
                        ) : (
                            setorans.map((s) => (
                                <div key={s.id} className="p-4 space-y-3 bg-white">
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <p className="font-bold text-emerald-950 text-base">{s.rt}</p>
                                            <p className="text-[11px] font-mono text-emerald-950/60 mt-0.5">
                                                {s.tgl_setor || '-'}
                                            </p>
                                        </div>
                                        <StatusBadge status={s.status} />
                                    </div>

                                    <div className="flex justify-between items-center bg-emerald-50/60 p-3 rounded-2xl border border-emerald-950/10">
                                        <span className="text-xs font-bold text-emerald-950/70">Nominal:</span>
                                        <span className="font-black text-emerald-700 font-mono text-sm tabular-nums">
                                            {fmt(s.total_disetor)}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setShowDetail(s)}
                                            className="col-span-2 bg-emerald-50 text-emerald-950 border border-emerald-950/15 py-2.5 rounded-full font-bold text-xs cursor-pointer"
                                        >
                                            Lihat Detail &amp; Catatan
                                        </button>

                                        {s.status === 'MENUNGGU' && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => handleTerima(s.id)}
                                                    className="bg-emerald-600 text-white py-2.5 rounded-full font-bold text-xs shadow-xs cursor-pointer"
                                                >
                                                    Terima
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCatatan('');
                                                        setShowTolak(s);
                                                    }}
                                                    className="bg-emerald-950 text-white py-2.5 rounded-full font-bold text-xs cursor-pointer"
                                                >
                                                    Tolak
                                                </button>
                                            </>
                                        )}

                                        {s.status === 'DITERIMA' && (
                                            <button
                                                type="button"
                                                onClick={() => handleBatalkan(s.id)}
                                                className="col-span-2 bg-white text-emerald-950 border border-emerald-950/20 py-2.5 rounded-full font-bold text-xs cursor-pointer"
                                            >
                                                Batalkan Penerimaan
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* ═══ MODAL DETAIL SETORAN ═══ */}
            {showDetail && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-emerald-950/10 text-emerald-950">
                        <div className="flex justify-between items-start gap-3 mb-5">
                            <div>
                                <h3 className="font-black text-xl text-emerald-950">Detail Setoran</h3>
                                <p className="text-xs font-bold text-emerald-700 mt-0.5">
                                    {showDetail.rt} {showDetail.bulan ? `• ${showDetail.bulan}` : ''}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowDetail(null)}
                                className="text-emerald-950/60 hover:text-emerald-950 hover:bg-emerald-50 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between bg-emerald-50/40 px-4 py-2.5 rounded-2xl border border-emerald-950/10">
                                <span className="text-xs font-bold text-emerald-950/70">Status Saat Ini</span>
                                <StatusBadge status={showDetail.status} />
                            </div>

                            {/* Rincian Metode */}
                            <div className="bg-emerald-50/40 p-4 rounded-2xl border border-emerald-950/10">
                                <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2.5">
                                    Rincian Metode Pembayaran
                                </p>
                                <div className="flex justify-between text-sm py-1">
                                    <span className="text-emerald-950/75">Cash</span>
                                    <span className="font-bold font-mono text-emerald-950 tabular-nums">
                                        {fmt(showDetail.total_cash)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm py-1">
                                    <span className="text-emerald-950/75">Transfer</span>
                                    <span className="font-bold font-mono text-emerald-950 tabular-nums">
                                        {fmt(showDetail.total_transfer)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm py-1">
                                    <span className="text-emerald-950/75">QRIS</span>
                                    <span className="font-bold font-mono text-emerald-950 tabular-nums">
                                        {fmt(showDetail.total_qris)}
                                    </span>
                                </div>
                                <div className="border-t border-emerald-950/10 mt-2.5 pt-2.5 flex justify-between text-sm">
                                    <span className="font-extrabold text-emerald-950">Total Disetor</span>
                                    <span className="font-black font-mono text-emerald-700 tabular-nums">
                                        {fmt(showDetail.total_disetor)}
                                    </span>
                                </div>
                            </div>

                            {/* Catatan dari RT */}
                            <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
                                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-1">
                                    Catatan dari RT
                                </p>
                                <p className="text-sm font-medium text-emerald-950 italic">
                                    "{showDetail.catatan_rt || 'Tidak ada catatan dari RT'}"
                                </p>
                            </div>

                            {/* Catatan dari Paguyuban */}
                            {showDetail.catatan_paguyuban && (
                                <div className="bg-emerald-950 text-white p-4 rounded-2xl border border-white/10">
                                    <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">
                                        Catatan Paguyuban
                                    </p>
                                    <p className="text-sm font-medium text-white italic">
                                        "{showDetail.catatan_paguyuban}"
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2.5">
                            {showDetail.status === 'MENUNGGU' && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => handleTerima(showDetail.id)}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-full text-xs md:text-sm transition-colors cursor-pointer"
                                    >
                                        Terima Setoran
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const target = showDetail;
                                            setShowDetail(null);
                                            setCatatan('');
                                            setShowTolak(target);
                                        }}
                                        className="flex-1 bg-emerald-950 hover:bg-emerald-900 text-white font-bold py-2.5 px-4 rounded-full text-xs md:text-sm transition-colors cursor-pointer"
                                    >
                                        Tolak
                                    </button>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={() => setShowDetail(null)}
                                className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-950/15 font-bold py-2.5 rounded-full text-xs md:text-sm transition-colors cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ MODAL TOLAK ═══ */}
            {showTolak && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-emerald-950/10 text-emerald-950">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white flex items-center justify-center mx-auto mb-4 font-black text-lg">
                            !
                        </div>
                        <h3 className="font-black text-xl text-emerald-950 text-center mb-1.5">
                            Tolak Setoran?
                        </h3>
                        <p className="text-xs md:text-sm text-emerald-950/70 text-center mb-4">
                            Anda akan menolak setoran dari <strong className="text-emerald-950">{showTolak.rt}</strong>.
                        </p>

                        <form onSubmit={handleTolak}>
                            <label className="block text-[11px] font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                Alasan Penolakan (Wajib)
                            </label>
                            <textarea
                                value={catatan}
                                onChange={(e) => setCatatan(e.target.value)}
                                required
                                placeholder="Tuliskan alasan penolakan..."
                                className="w-full border border-emerald-950/15 bg-emerald-50/30 focus:bg-white rounded-2xl p-3 text-sm font-medium text-emerald-950 focus:border-emerald-600 outline-none mb-4 transition-colors"
                                rows="3"
                            />
                            <div className="flex gap-2.5">
                                <button
                                    type="button"
                                    disabled={submittingTolak}
                                    onClick={() => {
                                        setShowTolak(null);
                                        setCatatan('');
                                    }}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingTolak}
                                    className="flex-1 bg-emerald-950 hover:bg-emerald-900 disabled:opacity-50 text-white px-4 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors cursor-pointer"
                                >
                                    {submittingTolak ? 'Menyimpan...' : 'Tolak Setoran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

AdminSetoranIndex.layout = (page) => <AppLayout title="Konfirmasi Setoran">{page}</AppLayout>;