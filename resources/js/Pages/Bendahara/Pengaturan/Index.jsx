import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function PengaturanIndex({
    pengaturan = {},
    statistik = {},
    riwayat = [],
}) {
    const { flash } = usePage().props;
    const [activeTab, setActiveTab] = useState('iuran');

    const safePengaturan = pengaturan || {};
    const safeStatistik = statistik || {};
    const safeRiwayat = Array.isArray(riwayat) ? riwayat : [];

    // --- FORM 1: Iuran ---
    const iuranForm = useForm({
        iuran_kk: safePengaturan.iuran_kk ?? 20000,
        iuran_kos: safePengaturan.iuran_kos ?? 20000,
        alasan: '',
    });

    // --- FORM 2: Wilayah ---
    const wilayahForm = useForm({
        nama_rt: safePengaturan.nama_rt || '',
        nama_rw: safePengaturan.nama_rw || '',
        alamat_sekretariat: safePengaturan.alamat_sekretariat || '',
    });

    const submitIuran = (e) => {
        e.preventDefault();
        iuranForm.put('/bendahara/pengaturan/iuran', {
            preserveScroll: true,
            onSuccess: () => iuranForm.reset('alasan'),
        });
    };

    const submitWilayah = (e) => {
        e.preventDefault();
        wilayahForm.put('/bendahara/pengaturan/wilayah', { preserveScroll: true });
    };

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const tabs = [
        { id: 'iuran', label: 'Iuran' },
        { id: 'wilayah', label: 'Wilayah RT' },
    ];

    return (
        <>
            <Head title="Pengaturan RT" />
            <div className="space-y-6 max-w-5xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-950 font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-1.5">
                        <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            Konfigurasi Kas &amp; Profil RT
                        </span>
                        <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                            Pengaturan <span className="text-emerald-300">RT</span>
                        </h1>
                        <p className="text-sm text-white/80 font-medium">
                            Kelola nominal iuran dan profil wilayah RT Anda.
                        </p>
                    </div>
                </div>

                {/* ═══ TABS NAVIGATION ═══ */}
                <div className="flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm whitespace-nowrap transition-colors cursor-pointer ${
                                activeTab === tab.id
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-white text-emerald-950/75 border border-emerald-950/15 hover:bg-emerald-50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* ═══ TAB 1: IURAN ═══ */}
                {activeTab === 'iuran' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-emerald-50/75 p-5 rounded-3xl border border-emerald-200 shadow-xs text-center">
                                <p className="text-[11px] text-emerald-800 font-bold uppercase tracking-wider mb-1">
                                    Total Tagihan Bulan Depan
                                </p>
                                <p className="text-xl md:text-2xl font-black text-emerald-700 tabular-nums">
                                    {rupiah(safeStatistik.total_tagihan_bulan_depan)}
                                </p>
                            </div>
                            <div className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs text-center">
                                <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-wider mb-1">
                                    Jumlah KK Biasa
                                </p>
                                <p className="text-xl md:text-2xl font-black text-emerald-950 tabular-nums">
                                    {Number(safeStatistik.jumlah_kk_biasa || 0)} KK
                                </p>
                            </div>
                            <div className="bg-white p-5 rounded-3xl border border-emerald-950/10 shadow-xs text-center">
                                <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-wider mb-1">
                                    Jumlah Rumah Kos
                                </p>
                                <p className="text-xl md:text-2xl font-black text-emerald-950 tabular-nums">
                                    {Number(safeStatistik.jumlah_rumah_kos || 0)} Kos
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={submitIuran}
                            className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h2 className="text-base font-extrabold text-emerald-950">
                                    Nominal Iuran Bulanan
                                </h2>
                                <span className="text-xs font-bold text-emerald-700">Default RT</span>
                            </div>

                            <div className="p-6 md:p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Iuran KK Biasa *
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/60 font-extrabold text-sm">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                value={iuranForm.data.iuran_kk}
                                                onChange={(e) => iuranForm.setData('iuran_kk', e.target.value)}
                                                className="w-full pl-12 pr-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none font-black text-emerald-950 tabular-nums"
                                                required
                                            />
                                        </div>
                                        {iuranForm.errors.iuran_kk && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {iuranForm.errors.iuran_kk}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Iuran Rumah Kos *
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/60 font-extrabold text-sm">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                value={iuranForm.data.iuran_kos}
                                                onChange={(e) => iuranForm.setData('iuran_kos', e.target.value)}
                                                className="w-full pl-12 pr-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none font-black text-emerald-950 tabular-nums"
                                                required
                                            />
                                        </div>
                                        {iuranForm.errors.iuran_kos && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {iuranForm.errors.iuran_kos}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Alasan Perubahan (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={iuranForm.data.alasan}
                                            onChange={(e) => iuranForm.setData('alasan', e.target.value)}
                                            placeholder="Contoh: Kesepakatan rapat RT bulan ini"
                                            className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-sm font-medium text-emerald-950"
                                        />
                                        {iuranForm.errors.alasan && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {iuranForm.errors.alasan}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        disabled={iuranForm.processing}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        {iuranForm.processing ? 'Menyimpan...' : 'Simpan Nominal Iuran'}
                                    </button>
                                </div>
                            </div>
                        </form>

                        {/* RIWAYAT IURAN */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h3 className="font-extrabold text-emerald-950 text-base">
                                    Riwayat Perubahan Iuran
                                </h3>
                                <span className="text-xs font-bold text-emerald-950/60 tabular-nums">
                                    {safeRiwayat.length} catatan
                                </span>
                            </div>

                            <div className="p-6 space-y-3">
                                {safeRiwayat.length === 0 ? (
                                    <p className="text-sm text-emerald-950/60 text-center py-4 font-medium">
                                        Belum ada riwayat perubahan.
                                    </p>
                                ) : (
                                    safeRiwayat.map((r) => (
                                        <div
                                            key={r.id}
                                            className="flex flex-col md:flex-row md:justify-between md:items-center p-4 bg-emerald-50/35 rounded-2xl border border-emerald-950/10 gap-3"
                                        >
                                            <div className="space-y-1">
                                                <p className="text-xs md:text-sm font-bold text-emerald-950 tabular-nums">
                                                    KK Biasa:{' '}
                                                    <span className="line-through text-emerald-950/40 font-semibold">
                                                        {rupiah(r.iuran_kk_lama)}
                                                    </span>{' '}
                                                    →{' '}
                                                    <span className="text-emerald-700 font-extrabold">
                                                        {rupiah(r.iuran_kk_baru)}
                                                    </span>
                                                </p>
                                                <p className="text-xs md:text-sm font-bold text-emerald-950 tabular-nums">
                                                    Rumah Kos:{' '}
                                                    <span className="line-through text-emerald-950/40 font-semibold">
                                                        {rupiah(r.iuran_kos_lama)}
                                                    </span>{' '}
                                                    →{' '}
                                                    <span className="text-emerald-700 font-extrabold">
                                                        {rupiah(r.iuran_kos_baru)}
                                                    </span>
                                                </p>
                                                <p className="text-xs text-emerald-950/65 italic">
                                                    &ldquo;{r.alasan || 'Tanpa alasan'}&rdquo;
                                                </p>
                                            </div>
                                            <div className="md:text-right text-xs text-emerald-950/65 shrink-0">
                                                <p className="font-mono tabular-nums">{r.tgl}</p>
                                                <p className="font-bold text-emerald-950 mt-0.5">
                                                    Oleh: {r.diubah_oleh}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB 3: WILAYAH RT ═══ */}
                {activeTab === 'wilayah' && (
                    <form
                        onSubmit={submitWilayah}
                        className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden"
                    >
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                            <h2 className="text-base font-extrabold text-emerald-950">
                                Profil Wilayah RT
                            </h2>
                        </div>

                        <div className="p-6 md:p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                        Nama RT *
                                    </label>
                                    <input
                                        type="text"
                                        value={wilayahForm.data.nama_rt}
                                        onChange={(e) => wilayahForm.setData('nama_rt', e.target.value)}
                                        className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-sm font-bold text-emerald-950"
                                        required
                                    />
                                    {wilayahForm.errors.nama_rt && (
                                        <p className="text-xs text-rose-900 font-bold mt-1.5">
                                            {wilayahForm.errors.nama_rt}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                        Nama RW
                                    </label>
                                    <input
                                        type="text"
                                        value={wilayahForm.data.nama_rw}
                                        onChange={(e) => wilayahForm.setData('nama_rw', e.target.value)}
                                        className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-sm font-bold text-emerald-950"
                                    />
                                    {wilayahForm.errors.nama_rw && (
                                        <p className="text-xs text-rose-900 font-bold mt-1.5">
                                            {wilayahForm.errors.nama_rw}
                                        </p>
                                    )}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                        Alamat Sekretariat RT
                                    </label>
                                    <textarea
                                        value={wilayahForm.data.alamat_sekretariat}
                                        onChange={(e) =>
                                            wilayahForm.setData('alamat_sekretariat', e.target.value)
                                        }
                                        rows={3}
                                        className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none text-sm font-medium text-emerald-950 resize-none"
                                    />
                                    {wilayahForm.errors.alamat_sekretariat && (
                                        <p className="text-xs text-rose-900 font-bold mt-1.5">
                                            {wilayahForm.errors.alamat_sekretariat}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={wilayahForm.processing}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {wilayahForm.processing ? 'Menyimpan...' : 'Simpan Profil Wilayah'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

            </div>
        </>
    );
}

PengaturanIndex.layout = (page) => <AppLayout title="Pengaturan RT">{page}</AppLayout>;