import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useRef } from 'react';

export default function SetorPaguyubanIndex({ riwayat_setoran = [], saldo_kas = 0, setoran_bulan_ini }) {

    const listRiwayat = Array.isArray(riwayat_setoran) ? riwayat_setoran : [];

    const inputBukti = useRef(null);
    const { data, setData, post, processing, reset, errors, progress } = useForm({
        total_setor: setoran_bulan_ini?.total_setor ?? '',
        catatan: setoran_bulan_ini?.catatan ?? '',
        bukti_setoran: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/bendahara/setor-paguyuban', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                reset('bukti_setoran');
                if (inputBukti.current) inputBukti.current.value = '';
            },
        });
    };

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    return (
        <>
            <Head title="Setor ke Paguyuban" />
            <div className="space-y-6 max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">


                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-1.5">
                        <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            Pelaporan &amp; Penyetoran Kas
                        </span>
                        <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                            Setor ke <span className="text-emerald-300">Paguyuban</span>
                        </h1>
                        <p className="text-sm text-white/80 font-medium">
                            Kirim laporan dan setoran uang kas RT Anda ke Paguyuban Pusat.
                        </p>
                    </div>
                </div>

                {/* ═══ GRID UTAMA: FORM KIRI, RIWAYAT KANAN ═══ */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

                    {/* KOLOM KIRI: FORM SETOR */}
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                            <h2 className="font-extrabold text-emerald-950 text-base">
                                Setoran Bulan Ini
                            </h2>
                            <span className="text-[11px] font-bold text-emerald-700">Form Setor</span>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Kartu Estimasi Kas Tersedia */}
                            <div className="relative overflow-hidden bg-emerald-950 text-white p-5 md:p-6 rounded-3xl border border-white/10 shadow-md">
                                <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
                                <div className="relative z-10 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-emerald-200 font-bold tracking-wider uppercase text-[10px]">
                                            Estimasi Kas Tersedia
                                        </p>
                                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                                            Kas RT
                                        </span>
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-black tracking-tight text-emerald-300 tabular-nums">
                                        {rupiah(saldo_kas)}
                                    </h3>
                                    <p className="text-[11px] text-white/70 font-medium pt-1 border-t border-white/10">
                                        Dihitung dari total iuran masuk dikurangi total setor diterima.
                                    </p>
                                </div>
                            </div>

                            {setoran_bulan_ini?.status === 'DITERIMA' ? (
                                <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
                                    <p className="font-bold">Setoran bulan ini sudah diterima dan dikunci.</p>
                                    <Link href={'/bendahara/setor-paguyuban/' + setoran_bulan_ini.id} className="font-semibold underline">Lihat detail setoran</Link>
                                </div>
                            ) : <form onSubmit={submit} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                        Jumlah Setor (Rp) *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/60 font-extrabold text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.total_setor}
                                            onChange={(e) => setData('total_setor', e.target.value)}
                                            placeholder="0"
                                            min="1000"
                                            step="0.01"
                                            className="w-full pl-12 pr-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none font-black text-xl text-emerald-950 bg-emerald-50/30 focus:bg-white transition-colors tabular-nums"
                                            required
                                        />
                                    </div>
                                    {errors.total_setor && (
                                        <p className="text-xs text-rose-900 mt-1.5 font-bold">
                                            {errors.total_setor}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                        Catatan (Opsional)
                                    </label>
                                    <textarea
                                        value={data.catatan}
                                        onChange={(e) => setData('catatan', e.target.value)}
                                        rows={3}
                                        placeholder="Tambahkan catatan untuk paguyuban..."
                                        className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors resize-none text-sm font-medium text-emerald-950"
                                    />
                                    {errors.catatan && (
                                        <p className="text-xs text-rose-900 mt-1.5 font-bold">
                                            {errors.catatan}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="bukti-setoran" className="mb-2 block text-xs font-bold uppercase tracking-wider">Bukti Setoran</label>
                                    <input id="bukti-setoran" ref={inputBukti} type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(event) => setData('bukti_setoran', event.target.files[0] ?? null)} className="w-full rounded-xl border border-emerald-950/15 p-2 text-sm" />
                                    <p className="mt-1 text-xs text-emerald-950/70">JPG, PNG, atau PDF. Maksimal 5 MB.</p>
                                    {setoran_bulan_ini?.bukti_url && <a href={setoran_bulan_ini.bukti_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-bold text-emerald-800 underline">Lihat bukti yang sudah diunggah</a>}
                                    {errors.bukti_setoran && <p className="mt-1 text-xs font-bold text-rose-900">{errors.bukti_setoran}</p>}
                                    {progress && <p role="status" className="mt-1 text-xs">Mengunggah bukti {progress.percentage}%</p>}
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-full shadow-md transition-colors text-xs md:text-sm disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Memproses...' : setoran_bulan_ini ? 'Kirim Ulang Setoran' : 'Kirim Setoran Sekarang'}
                                </button>
                            </form>}
                        </div>
                    </div>

                    {/* KOLOM KANAN: RIWAYAT SETORAN */}
                    <div className="lg:col-span-3 bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden flex flex-col min-h-[460px]">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                            <h2 className="font-extrabold text-emerald-950 text-base">
                                Riwayat Setoran
                            </h2>
                            <span className="text-xs font-bold text-emerald-950/60 tabular-nums">
                                {listRiwayat.length} setoran
                            </span>
                        </div>

                        <div className="p-6 space-y-3.5 flex-1">
                            {listRiwayat.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center px-4">
                                    <p className="text-sm font-extrabold text-emerald-950">
                                        Belum Ada Riwayat Setoran
                                    </p>
                                    <p className="text-xs text-emerald-950/60 mt-1 max-w-xs">
                                        Setoran yang Anda kirim ke Paguyuban Pusat akan tercatat di sini.
                                    </p>
                                </div>
                            ) : (
                                listRiwayat.map((r) => {
                                    const isDiterima = r.status === 'DITERIMA';
                                    const isDitolak = r.status === 'DITOLAK';
                                    return (
                                        <div
                                            key={r.id}
                                            className={`border rounded-2xl p-4 md:p-5 transition-colors ${
                                                isDitolak
                                                    ? 'bg-rose-50/35 border-rose-200 hover:bg-rose-50/60'
                                                    : 'bg-white border-emerald-950/10 hover:bg-emerald-50/35'
                                            }`}
                                        >
                                            <div className="flex justify-between items-center gap-2 mb-2">
                                                <span className="text-xs font-mono font-bold text-emerald-950/75 bg-emerald-50/70 border border-emerald-950/10 px-3 py-1 rounded-full tabular-nums">
                                                    {r.tanggal}
                                                </span>

                                                {isDiterima && (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                                        Dikonfirmasi
                                                    </span>
                                                )}
                                                {isDitolak && (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-900 border border-rose-200">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                                        Perlu diperbaiki
                                                    </span>
                                                )}
                                                {!isDiterima && !isDitolak && (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50/75 text-emerald-950 border border-emerald-950/15">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-950/60" />
                                                        Menunggu
                                                    </span>
                                                )}
                                            </div>

                                            <p
                                                className={`font-black font-mono text-xl md:text-2xl mt-1 tabular-nums ${
                                                    isDiterima
                                                        ? 'text-emerald-700'
                                                        : isDitolak
                                                        ? 'text-rose-900'
                                                        : 'text-emerald-950'
                                                }`}
                                            >
                                                {rupiah(r.total_setor)} <span className="text-xs font-medium">diajukan</span>
                                            </p>

                                            {r.nominal_aktual != null && <p className="mt-1 text-sm font-semibold">Diterima {rupiah(r.nominal_aktual)}</p>}
                                            {r.catatan_paguyuban && <p className="mt-2 text-sm">Catatan Paguyuban — {r.catatan_paguyuban}</p>}
                                            <Link href={'/bendahara/setor-paguyuban/' + r.id} className="mt-2 inline-block text-xs font-bold text-emerald-800 underline">Lihat detail setoran</Link>
                                            {r.catatan && (
                                                <div className="mt-3 p-3 bg-emerald-50/40 rounded-xl border border-emerald-950/10">
                                                    <p className="text-xs text-emerald-950/75 font-medium italic">
                                                        &ldquo;{r.catatan}&rdquo;
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}

SetorPaguyubanIndex.layout = (page) => <AppLayout title="Setor Paguyuban">{page}</AppLayout>;
