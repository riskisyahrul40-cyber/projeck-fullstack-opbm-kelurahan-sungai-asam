import AppLayout from '@/Layouts/AppLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';

export default function AdminLaporanIndex({ summary, rts = [], filters }) {
    const [bulan, setBulan] = useState(filters.bulan || '');
    const [rtId, setRtId] = useState(filters.rt_id || '');
    const [status, setStatus] = useState(filters.status || 'ALL');

    const applyFilter = (e) => {
        e.preventDefault();
        router.get('/admin/laporan', { bulan, rt_id: rtId, status }, { preserveState: true, preserveScroll: true });
    };

    const handleQuickStatus = (nextStatus) => {
        setStatus(nextStatus);
        router.get('/admin/laporan', { bulan, rt_id: rtId, status: nextStatus }, { preserveState: true, preserveScroll: true });
    };

    const downloadPdf = () => {
        window.location.href = `/admin/laporan/export-pdf?bulan=${bulan}&rt_id=${rtId}&status=${status}`;
    };

    const downloadExcel = () => {
        window.location.href = `/admin/laporan/export-excel?bulan=${bulan}&rt_id=${rtId}&status=${status}`;
    };

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const daftarRt = summary?.rts || [];

    const isSudahSetor = (item) => item.status === 'DITERIMA' || Number(item.total_disetor) > 0;

    const jumlahSudahSetor = useMemo(
        () => daftarRt.filter((item) => isSudahSetor(item)).length,
        [daftarRt]
    );

    const jumlahBelumSetor = useMemo(
        () => daftarRt.filter((item) => !isSudahSetor(item)).length,
        [daftarRt]
    );

    const StatusBadge = ({ status }) => {
        const cfg = {
            DITERIMA: {
                bg: 'bg-emerald-50 border-emerald-200',
                text: 'text-emerald-700',
                dot: 'bg-emerald-600',
                label: 'Sudah Setor',
            },
            MENUNGGU: {
                bg: 'bg-amber-50 border-amber-200',
                text: 'text-amber-800',
                dot: 'bg-amber-500',
                label: 'Menunggu Cek',
            },
            BELUM_SETOR: {
                bg: 'bg-rose-50 border-rose-200',
                text: 'text-rose-900',
                dot: 'bg-rose-800',
                label: 'Belum Setor',
            },
            DITOLAK: {
                bg: 'bg-rose-100/80 border-rose-300',
                text: 'text-rose-950',
                dot: 'bg-rose-900',
                label: 'Ditolak (Belum Setor)',
            },
        }[status] || {
            bg: 'bg-rose-50 border-rose-200',
            text: 'text-rose-900',
            dot: 'bg-rose-800',
            label: status || 'Belum Setor',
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
            <Head title="Laporan Global" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-9 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200 mb-3">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Periode {summary?.bulan_label || '-'}
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                                Laporan Global <span className="text-emerald-300">Paguyuban</span>
                            </h1>
                            <p className="text-white/80 text-sm mt-1.5 font-medium">
                                Ringkasan data setoran yang sudah masuk dan belum masuk per RT.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={downloadPdf}
                                className="bg-white text-emerald-950 hover:bg-emerald-50 px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors cursor-pointer"
                            >
                                Export PDF
                            </button>
                            <button
                                type="button"
                                onClick={downloadExcel}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors cursor-pointer"
                            >
                                Export Excel
                            </button>
                        </div>
                    </div>
                </div>

                {/* ═══ FILTER LENGKAP (BULAN, RT, STATUS) ═══ */}
                <div className="bg-white p-5 md:p-6 rounded-3xl shadow-xs border border-emerald-950/10">
                    <form onSubmit={applyFilter} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-2">
                                Bulan Laporan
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

                        <div>
                            <label className="block text-[11px] font-bold text-emerald-950/65 uppercase tracking-wider mb-2">
                                Status Setoran
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full border border-emerald-950/15 bg-emerald-50/30 rounded-2xl px-4 py-2.5 text-sm font-semibold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors"
                            >
                                <option value="ALL">Semua Status</option>
                                <option value="DITERIMA">Sudah Setor (Diterima)</option>
                                <option value="MENUNGGU">Menunggu Cek</option>
                                <option value="BELUM_SETOR">Belum Setor</option>
                                <option value="DITOLAK">Ditolak</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md shadow-emerald-950/10 transition-colors h-[44px] cursor-pointer"
                        >
                            Tampilkan Data
                        </button>
                    </form>
                </div>

                {/* ═══ KARTU STATISTIK (PEMBEDA WARNA SUDAH SETOR VS BELUM SETOR) ═══ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-emerald-50/70 rounded-3xl p-5 md:p-6 border border-emerald-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                                RT Sudah Setor
                            </span>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                        </div>
                        <p className="text-3xl font-black text-emerald-700 tabular-nums">{jumlahSudahSetor}</p>
                        <p className="text-xs text-emerald-900/70 font-medium mt-1.5">
                            Dari {summary?.total_rt || 0} RT terdaftar
                        </p>
                    </div>

                    <div className="bg-rose-50/75 rounded-3xl p-5 md:p-6 border border-rose-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-rose-900 uppercase tracking-wider">
                                RT Belum Setor
                            </span>
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-800" />
                        </div>
                        <p className="text-3xl font-black text-rose-900 tabular-nums">{jumlahBelumSetor}</p>
                        <p className="text-xs text-rose-950/70 font-medium mt-1.5">
                            Belum ada setoran masuk
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 md:p-6 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                            Total KK &amp; Warga
                        </p>
                        <p className="text-3xl font-black text-emerald-950 tabular-nums">{summary?.total_kk || 0}</p>
                        <p className="text-xs text-emerald-950/60 font-medium mt-1.5">
                            {summary?.total_warga || 0} jiwa terdaftar
                        </p>
                    </div>

                    <div className="bg-emerald-950 rounded-3xl p-5 md:p-6 text-white shadow-lg border border-white/10">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-emerald-200 uppercase tracking-wider">
                                Total Setoran Masuk
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Masuk
                            </span>
                        </div>
                        <p className="text-2xl md:text-3xl font-black text-white tracking-tight tabular-nums">
                            {rupiah(summary?.total_setoran)}
                        </p>
                        <p className="text-xs text-emerald-200/80 mt-1.5">Periode {summary?.bulan_label || '-'}</p>
                    </div>
                </div>

                {/* ═══ TABEL RINCIAN SETORAN (PEMBEDA WARNA JELAS) ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                Rincian Setoran per RT
                            </h2>
                            <p className="text-xs text-emerald-950/65 mt-0.5">
                                Hijau = Sudah Setor • Merah Kalem = Belum Setor
                            </p>
                        </div>

                        <div className="inline-flex rounded-full bg-white p-1 border border-emerald-950/10 self-start lg:self-auto">
                            <button
                                type="button"
                                onClick={() => handleQuickStatus('ALL')}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'ALL'
                                        ? 'bg-emerald-950 text-white'
                                        : 'text-emerald-950/75 hover:text-emerald-950'
                                }`}
                            >
                                Semua ({daftarRt.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => handleQuickStatus('DITERIMA')}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'DITERIMA'
                                        ? 'bg-emerald-600 text-white'
                                        : 'text-emerald-700 hover:bg-emerald-50'
                                }`}
                            >
                                Sudah Setor ({jumlahSudahSetor})
                            </button>
                            <button
                                type="button"
                                onClick={() => handleQuickStatus('BELUM_SETOR')}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                    status === 'BELUM_SETOR'
                                        ? 'bg-rose-900 text-white'
                                        : 'text-rose-900 hover:bg-rose-50'
                                }`}
                            >
                                Belum Setor ({jumlahBelumSetor})
                            </button>
                        </div>
                    </div>

                    {/* Tampilan Desktop */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                <tr>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Nama RT</th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Ketua RT</th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Waktu Setor</th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-right">
                                        Total Disetor
                                    </th>
                                    <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-950/10">
                                {daftarRt.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-10 text-emerald-950/60">
                                            Tidak ada data yang cocok dengan filter.
                                        </td>
                                    </tr>
                                ) : (
                                    daftarRt.map((rt) => {
                                        const sudahSetor = isSudahSetor(rt);
                                        return (
                                            <tr
                                                key={rt.id}
                                                className={`transition-colors ${
                                                    sudahSetor
                                                        ? 'bg-emerald-50/35 hover:bg-emerald-50/70'
                                                        : 'bg-rose-50/55 hover:bg-rose-50/90'
                                                }`}
                                            >
                                                <td
                                                    className={`px-6 py-4 font-bold border-l-4 ${
                                                        sudahSetor
                                                            ? 'border-l-emerald-600 text-emerald-950'
                                                            : 'border-l-rose-800 text-rose-950'
                                                    }`}
                                                >
                                                    {rt.nama_rt}
                                                </td>
                                                <td className="px-6 py-4 text-emerald-950/75 font-medium">{rt.ketua}</td>
                                                <td className="px-6 py-4 text-emerald-950/65 font-mono text-xs">
                                                    {rt.tgl_setor || '-'}
                                                </td>
                                                <td
                                                    className={`px-6 py-4 text-right font-extrabold font-mono tabular-nums ${
                                                        sudahSetor ? 'text-emerald-700' : 'text-rose-900'
                                                    }`}
                                                >
                                                    {rupiah(rt.total_disetor)}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <StatusBadge status={rt.status} />
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Tampilan Mobile (Card) */}
                    <div className="md:hidden divide-y divide-emerald-950/10">
                        {daftarRt.length === 0 ? (
                            <div className="text-center py-8 text-emerald-950/60 font-medium text-sm">
                                Tidak ada data yang cocok.
                            </div>
                        ) : (
                            daftarRt.map((rt) => {
                                const sudahSetor = isSudahSetor(rt);
                                return (
                                    <div
                                        key={rt.id}
                                        className={`p-4 space-y-3 border-l-4 ${
                                            sudahSetor
                                                ? 'bg-emerald-50/35 border-l-emerald-600'
                                                : 'bg-rose-50/60 border-l-rose-800'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start gap-2">
                                            <div>
                                                <p className="font-bold text-emerald-950 text-base">{rt.nama_rt}</p>
                                                <p className="text-xs text-emerald-950/65 font-medium mt-0.5">
                                                    Ketua: {rt.ketua}
                                                </p>
                                            </div>
                                            <StatusBadge status={rt.status} />
                                        </div>

                                        <div
                                            className={`flex justify-between items-center p-3 rounded-2xl border ${
                                                sudahSetor
                                                    ? 'bg-emerald-50/80 border-emerald-200/80'
                                                    : 'bg-rose-50 border-rose-200/80'
                                            }`}
                                        >
                                            <span className="text-xs font-bold text-emerald-950/75">Total Setor:</span>
                                            <span
                                                className={`font-black font-mono text-sm tabular-nums ${
                                                    sudahSetor ? 'text-emerald-700' : 'text-rose-900'
                                                }`}
                                            >
                                                {rupiah(rt.total_disetor)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between text-xs text-emerald-950/65">
                                            <span>Waktu Setor:</span>
                                            <span className="font-mono">{rt.tgl_setor || '-'}</span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

            </div>
        </>
    );
}

AdminLaporanIndex.layout = (page) => <AppLayout title="Laporan Global">{page}</AppLayout>;