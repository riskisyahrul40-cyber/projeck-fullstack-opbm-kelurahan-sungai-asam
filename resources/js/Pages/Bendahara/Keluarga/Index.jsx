import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function KeluargaIndex({ keluargas, filters = {}, stats = {} }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [tipe, setTipe] = useState(filters?.tipe || '');
    const [showDelete, setShowDelete] = useState(null);

    const applyFilter = (e, nextTipe = tipe) => {
        if (e) e.preventDefault();
        router.get(
            '/bendahara/keluarga',
            { search, tipe: nextTipe },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSelectTipe = (nextTipe) => {
        setTipe(nextTipe);
        router.get(
            '/bendahara/keluarga',
            { search, tipe: nextTipe },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilter = () => {
        setSearch('');
        setTipe('');
        router.get('/bendahara/keluarga');
    };

    const handleDelete = (id) => {
        router.delete(`/bendahara/keluarga/${id}`, {
            preserveScroll: true,
            onSuccess: () => setShowDelete(null),
        });
    };

    const handleResetPassword = (k) => {
        if (confirm(`Apakah Anda yakin ingin mereset password akun untuk ${k.nama_kk}?`)) {
            router.post(`/bendahara/keluarga/${k.id}/reset-password`, {}, { preserveScroll: true });
        }
    };

    const data = Array.isArray(keluargas) ? keluargas : (keluargas?.data || []);
    const links = Array.isArray(keluargas) ? [] : (keluargas?.links || []);

    const renderTipeBadge = (tipeKeluarga) => {
        if (tipeKeluarga === 'RUMAH_KOS') {
            return (
                <span className="inline-flex items-center gap-1.5 bg-emerald-50/70 text-emerald-950 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-950/15 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-950/60" />
                    Rumah Kos
                </span>
            );
        }
        if (tipeKeluarga === 'PELAKU_USAHA') {
            return (
                <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-600 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-200" />
                    Pelaku Usaha
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-200 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                KK Biasa
            </span>
        );
    };

    return (
        <>
            <Head title="Data Warga" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ FLASH MESSAGES ═══ */}
                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <p className="text-emerald-950 font-bold text-sm">{flash.success}</p>
                    </div>
                )}
                {flash?.error && (
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-800 shrink-0" />
                        <p className="text-rose-900 font-bold text-sm">{flash.error}</p>
                    </div>
                )}
                {usePage().props.errors?.error && (
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-800 shrink-0" />
                        <p className="text-rose-900 font-bold text-sm">{usePage().props.errors.error}</p>
                    </div>
                )}

                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Pendataan Wilayah RT
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                Data Warga &amp; <span className="text-emerald-300">Pelaku Usaha</span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Kelola KK biasa, rumah kos, dan pelaku usaha di lingkungan RT Anda.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                                href="/bendahara/keluarga/create?tipe=PELAKU_USAHA"
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors"
                            >
                                + Tambah Pelaku Usaha
                            </Link>
                            <Link
                                href="/bendahara/keluarga/create"
                                className="bg-white text-emerald-950 hover:bg-emerald-50 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors"
                            >
                                + Tambah Warga
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ═══ STATISTIK CARDS ═══ */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-emerald-950 rounded-3xl p-5 text-white shadow-lg border border-white/10">
                        <p className="text-emerald-200 text-[10px] font-bold uppercase tracking-widest mb-1">
                            Total KK
                        </p>
                        <p className="text-2xl md:text-4xl font-black tabular-nums">{stats?.total_kk || 0}</p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-emerald-950/60 text-[10px] font-bold uppercase tracking-widest mb-1">
                            Total Warga
                        </p>
                        <p className="text-2xl md:text-4xl font-black text-emerald-950 tabular-nums">
                            {stats?.total_warga || 0}
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-emerald-950/60 text-[10px] font-bold uppercase tracking-widest mb-1">
                            KK Biasa
                        </p>
                        <p className="text-2xl md:text-4xl font-black text-emerald-950 tabular-nums">
                            {stats?.kk_biasa || 0}
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-emerald-950/60 text-[10px] font-bold uppercase tracking-widest mb-1">
                            Rumah Kos
                        </p>
                        <p className="text-2xl md:text-4xl font-black text-emerald-950 tabular-nums">
                            {stats?.kk_kos || 0}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleSelectTipe(tipe === 'PELAKU_USAHA' ? '' : 'PELAKU_USAHA')}
                        className="col-span-2 md:col-span-1 text-left bg-emerald-50/75 rounded-3xl p-5 border border-emerald-200 shadow-xs cursor-pointer hover:bg-emerald-50 transition-colors"
                    >
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-emerald-800 text-[10px] font-bold uppercase tracking-widest">
                                Pelaku Usaha
                            </span>
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        </div>
                        <p className="text-2xl md:text-4xl font-black text-emerald-700 tabular-nums">
                            {stats?.kk_usaha || 0}
                        </p>
                    </button>
                </div>

                {/* ═══ TAB TIPE + FILTER & PENCARIAN ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-4 md:p-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            { value: '', label: 'Semua Tipe' },
                            { value: 'BIASA', label: `KK Biasa (${stats?.kk_biasa || 0})` },
                            { value: 'RUMAH_KOS', label: `Rumah Kos (${stats?.kk_kos || 0})` },
                            { value: 'PELAKU_USAHA', label: `Pelaku Usaha (${stats?.kk_usaha || 0})` },
                        ].map((tab) => (
                            <button
                                key={tab.value || 'ALL'}
                                type="button"
                                onClick={() => handleSelectTipe(tab.value)}
                                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                    tipe === tab.value
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-emerald-50/60 text-emerald-950/75 hover:bg-emerald-100 border border-emerald-950/10'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={applyFilter} className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4">
                        <div className="md:col-span-2">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, NIK, atau no HP..."
                                className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm font-medium text-emerald-950"
                            />
                        </div>

                        <select
                            value={tipe}
                            onChange={(e) => handleSelectTipe(e.target.value)}
                            className="px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white font-bold text-emerald-950 text-sm cursor-pointer"
                        >
                            <option value="">Semua Tipe</option>
                            <option value="BIASA">KK Biasa</option>
                            <option value="RUMAH_KOS">Rumah Kos</option>
                            <option value="PELAKU_USAHA">Pelaku Usaha</option>
                        </select>

                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full font-bold transition-colors shadow-xs text-sm cursor-pointer"
                            >
                                Cari Data
                            </button>
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="px-4 py-3 border border-emerald-950/15 rounded-full hover:bg-emerald-50 transition-colors font-bold text-emerald-950 text-xs cursor-pointer"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </div>

                {/* ═══ LIST DATA WARGA ═══ */}
                {data.length === 0 ? (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-12 text-center space-y-3">
                        <p className="text-emerald-950 font-black text-xl">
                            {tipe === 'PELAKU_USAHA'
                                ? 'Belum Ada Data Pelaku Usaha'
                                : 'Belum Ada Data Warga'}
                        </p>
                        <p className="text-sm text-emerald-950/60 font-medium">
                            {tipe === 'PELAKU_USAHA'
                                ? 'Klik tombol "Tambah Pelaku Usaha" untuk mencatat pelaku usaha di RT.'
                                : 'Silakan klik tombol "Tambah Warga" di atas untuk mulai mengelola data.'}
                        </p>
                        <div className="pt-2">
                            <Link
                                href={
                                    tipe === 'PELAKU_USAHA'
                                        ? '/bendahara/keluarga/create?tipe=PELAKU_USAHA'
                                        : '/bendahara/keluarga/create'
                                }
                                className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full text-xs font-bold transition-colors"
                            >
                                {tipe === 'PELAKU_USAHA' ? '+ Tambah Pelaku Usaha' : '+ Tambah Warga'}
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">

                        {/* TAMPILAN DESKTOP */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-emerald-50/40 border-b border-emerald-950/10 text-emerald-950/65">
                                    <tr>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Nama KK</th>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">NIK KK</th>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Tipe</th>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider">Alamat</th>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">Anggota</th>
                                        <th className="px-6 py-4 font-bold uppercase text-[11px] tracking-wider text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {data.map((k) => (
                                        <tr key={k.id} className="hover:bg-emerald-50/35 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-2xl bg-emerald-950 flex items-center justify-center text-white font-black shrink-0">
                                                        {k.nama_kk?.charAt(0)?.toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-emerald-950 text-sm">{k.nama_kk}</p>
                                                        {k.no_hp && (
                                                            <p className="text-xs text-emerald-950/60 font-mono mt-0.5">
                                                                {k.no_hp}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-emerald-950/70 text-xs">{k.nik_kk}</td>
                                            <td className="px-6 py-4">{renderTipeBadge(k.tipe_keluarga)}</td>
                                            <td className="px-6 py-4 text-emerald-950/75 text-xs truncate max-w-[180px]" title={k.alamat}>
                                                {k.alamat}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="bg-emerald-50 text-emerald-950 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-950/10">
                                                    {k.jumlah_anggota || 0} orang
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                                    <Link
                                                        href={`/bendahara/keluarga/${k.id}`}
                                                        className="bg-white border border-emerald-950/15 text-emerald-950 hover:bg-emerald-50 px-3 py-1.5 rounded-full font-bold text-xs transition-colors"
                                                    >
                                                        Detail
                                                    </Link>
                                                    <Link
                                                        href={`/bendahara/keluarga/${k.id}/edit`}
                                                        className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-full font-bold text-xs transition-colors"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleResetPassword(k)}
                                                        className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                    >
                                                        Reset PW
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowDelete(k)}
                                                        className="bg-emerald-950 text-white hover:bg-emerald-900 px-3 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* TAMPILAN MOBILE */}
                        <div className="md:hidden divide-y divide-emerald-950/10">
                            {data.map((k) => (
                                <div key={k.id} className="p-4 space-y-3 hover:bg-emerald-50/30 transition-colors">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-2xl bg-emerald-950 flex items-center justify-center text-white font-black text-base shrink-0">
                                                {k.nama_kk?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-emerald-950 text-sm">{k.nama_kk}</p>
                                                <p className="text-[11px] text-emerald-950/60 font-mono mt-0.5">{k.nik_kk}</p>
                                            </div>
                                        </div>
                                        {renderTipeBadge(k.tipe_keluarga)}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-xs bg-emerald-50/40 p-3 rounded-2xl border border-emerald-950/10">
                                        <div>
                                            <span className="text-emerald-950/55">Anggota:</span>
                                            <p className="font-bold text-emerald-950">{k.jumlah_anggota || 0} Orang</p>
                                        </div>
                                        <div>
                                            <span className="text-emerald-950/55">No HP:</span>
                                            <p className="font-bold text-emerald-950 font-mono">{k.no_hp || '-'}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="text-emerald-950/55">Alamat:</span>
                                            <p className="font-bold text-emerald-950 truncate">{k.alamat}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            href={`/bendahara/keluarga/${k.id}`}
                                            className="w-full text-center bg-white border border-emerald-950/15 text-emerald-950 py-2 rounded-full font-bold text-xs"
                                        >
                                            Detail
                                        </Link>
                                        <Link
                                            href={`/bendahara/keluarga/${k.id}/edit`}
                                            className="w-full text-center bg-emerald-50 text-emerald-700 border border-emerald-200 py-2 rounded-full font-bold text-xs"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleResetPassword(k)}
                                            className="w-full bg-white text-emerald-950 border border-emerald-950/15 py-2 rounded-full font-bold text-xs cursor-pointer"
                                        >
                                            Reset PW
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowDelete(k)}
                                            className="w-full bg-emerald-950 text-white py-2 rounded-full font-bold text-xs cursor-pointer"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ PAGINATION ═══ */}
                {links.length > 3 && (
                    <div className="flex flex-wrap gap-1.5 justify-center pt-2">
                        {links.map((link, i) =>
                            link.url ? (
                                <Link
                                    key={i}
                                    href={link.url}
                                    className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                                        link.active
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'bg-white text-emerald-950 border border-emerald-950/15 hover:bg-emerald-50'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className="px-4 py-2 rounded-full text-xs font-bold text-emerald-950/35 bg-emerald-50/40 border border-emerald-950/10"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            )
                        )}
                    </div>
                )}
            </div>

            {/* ═══ MODAL DELETE ═══ */}
            {showDelete && (
                <div className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 md:p-7 text-center border border-emerald-950/10 text-emerald-950">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white flex items-center justify-center mx-auto mb-4 font-black text-lg">
                            !
                        </div>
                        <h3 className="text-xl font-black text-emerald-950">Hapus Data Warga?</h3>
                        <p className="text-sm text-emerald-950/65 mt-2 leading-relaxed font-medium">
                            Yakin ingin menghapus <strong className="text-emerald-950">{showDelete.nama_kk}</strong>? Seluruh data anggota dan akun login terkait akan dihapus.
                        </p>
                        <div className="flex gap-2.5 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowDelete(null)}
                                className="flex-1 px-4 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(showDelete.id)}
                                className="flex-1 px-4 py-2.5 bg-emerald-950 hover:bg-emerald-900 text-white rounded-full text-xs md:text-sm font-bold shadow-md transition-colors cursor-pointer"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

KeluargaIndex.layout = (page) => <AppLayout title="Data Warga">{page}</AppLayout>;