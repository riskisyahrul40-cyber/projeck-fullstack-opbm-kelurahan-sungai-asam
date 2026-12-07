import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';

export default function AdminRtIndex({ rts = [] }) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | ACTIVE | INACTIVE
    const [showDelete, setShowDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const activeCount = useMemo(
        () => rts.filter((rt) => Boolean(rt.is_active)).length,
        [rts]
    );

    const inactiveCount = useMemo(
        () => rts.filter((rt) => !Boolean(rt.is_active)).length,
        [rts]
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return rts.filter((rt) => {
            const matchesStatus =
                statusFilter === 'ALL'
                    ? true
                    : statusFilter === 'ACTIVE'
                    ? Boolean(rt.is_active)
                    : !Boolean(rt.is_active);

            if (!matchesStatus) return false;
            if (!q) return true;

            return (
                (rt.nama_rt || '').toLowerCase().includes(q) ||
                (rt.kode_rt || '').toLowerCase().includes(q) ||
                (rt.nama_rw || '').toLowerCase().includes(q) ||
                (rt.nama_ketua || '').toLowerCase().includes(q) ||
                (rt.no_hp_ketua || '').toLowerCase().includes(q)
            );
        });
    }, [rts, search, statusFilter]);

    const handleDelete = (id) => {
        setDeleting(true);
        router.delete(`/admin/rt/${id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowDelete(null);
                setDeleting(false);
            },
            onError: () => {
                setDeleting(false);
            },
        });
    };

    const fmt = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    return (
        <>
            <Head title="Data RT" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER (HIJAU GELAP MEWAH) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-9 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200 mb-3">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Manajemen Wilayah
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                                Data Rukun <span className="text-emerald-300">Tetangga</span>
                            </h1>
                            <p className="text-white/80 text-sm mt-1.5 font-medium">
                                Kelola semua data RT, akun Ketua RT, dan tarif iuran di Paguyuban OPBM.
                            </p>
                        </div>

                        <Link
                            href="/admin/rt/create"
                            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm shrink-0"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah RT Baru
                        </Link>
                    </div>
                </div>

                {/* ═══ STATISTIK RINGKAS (HIJAU & PUTIH) ═══ */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-3xl p-5 md:p-6 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                            Total RT
                        </p>
                        <p className="text-3xl font-black text-emerald-950 tabular-nums">{rts.length}</p>
                        <p className="text-xs text-emerald-950/60 font-medium mt-1.5">
                            {activeCount} RT Aktif • {inactiveCount} Non-Aktif
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 md:p-6 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                            Total KK
                        </p>
                        <p className="text-3xl font-black text-emerald-950 tabular-nums">
                            {rts.reduce((a, b) => a + Number(b.kk_count || 0), 0)}
                        </p>
                        <p className="text-xs text-emerald-950/60 font-medium mt-1.5">Kepala Keluarga Terdaftar</p>
                    </div>

                    <div className="bg-emerald-50/70 rounded-3xl p-5 md:p-6 border border-emerald-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                                Total Warga
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                Terdaftar
                            </span>
                        </div>
                        <p className="text-3xl font-black text-emerald-800 tabular-nums">
                            {rts.reduce((a, b) => a + Number(b.warga_count || 0), 0)}
                        </p>
                        <p className="text-xs text-emerald-900/70 font-medium mt-1.5">Jiwa di Seluruh RT</p>
                    </div>
                </div>

                {/* ═══ PENCARIAN & FILTER STATUS ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-1 bg-emerald-50/40 border border-emerald-950/10 rounded-2xl px-3.5 py-2 focus-within:border-emerald-600 focus-within:bg-white transition-colors">
                        <svg className="w-5 h-5 text-emerald-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama RT, kode, RW, nama ketua, atau no. HP..."
                            className="w-full py-1 bg-transparent border-none focus:ring-0 outline-none text-emerald-950 text-sm placeholder-emerald-950/45 font-medium"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="text-xs font-bold text-emerald-700 hover:text-emerald-950 px-2 py-1 rounded-full cursor-pointer"
                            >
                                Reset
                            </button>
                        )}
                    </div>

                    <div className="inline-flex rounded-full bg-emerald-50/60 p-1 border border-emerald-950/10 self-start md:self-auto">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('ALL')}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                statusFilter === 'ALL'
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-emerald-950/75 hover:text-emerald-950'
                            }`}
                        >
                            Semua ({rts.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('ACTIVE')}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                statusFilter === 'ACTIVE'
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-emerald-950/75 hover:text-emerald-950'
                            }`}
                        >
                            Aktif ({activeCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('INACTIVE')}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                statusFilter === 'INACTIVE'
                                    ? 'bg-emerald-950 text-white'
                                    : 'text-emerald-950/75 hover:text-emerald-950'
                            }`}
                        >
                            Non-Aktif ({inactiveCount})
                        </button>
                    </div>
                </div>

                {/* ═══ DAFTAR RT ═══ */}
                {filtered.length === 0 ? (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-12 text-center">
                        <p className="text-emerald-950 font-extrabold text-lg">Data RT Tidak Ditemukan</p>
                        <p className="text-sm text-emerald-950/60 mt-1">
                            Coba ubah kata kunci pencarian atau filter status, atau tambah RT baru.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filtered.map((rt) => (
                            <div
                                key={rt.id}
                                className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden hover:shadow-md hover:border-emerald-600/30 transition-all duration-200 flex flex-col"
                            >
                                {/* Header Card */}
                                <div className="bg-emerald-50/55 p-5 border-b border-emerald-950/10 flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-xs">
                                            {rt.nama_rt?.charAt(0)?.toUpperCase() || 'R'}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-extrabold text-emerald-950 text-base truncate">
                                                {rt.nama_rt}
                                            </h3>
                                            <p className="text-[11px] font-mono font-bold text-emerald-700 mt-0.5 truncate">
                                                KODE: {rt.kode_rt || '-'} {rt.nama_rw ? `• ${rt.nama_rw}` : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider border shrink-0 ${
                                            rt.is_active
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-emerald-950/10 text-emerald-950 border-emerald-950/20'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                rt.is_active ? 'bg-emerald-600' : 'bg-emerald-950/50'
                                            }`}
                                        />
                                        {rt.is_active ? 'AKTIF' : 'NON-AKTIF'}
                                    </span>
                                </div>

                                {/* Info Utama */}
                                <div className="p-5 flex-1 space-y-3.5">
                                    <div>
                                        <p className="text-[10px] text-emerald-950/55 font-bold uppercase tracking-wider">
                                            Ketua RT
                                        </p>
                                        <p className="text-sm font-bold text-emerald-950 truncate mt-0.5">
                                            {rt.nama_ketua || '-'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] text-emerald-950/55 font-bold uppercase tracking-wider">
                                            No. Handphone Ketua
                                        </p>
                                        <p className="text-sm font-bold text-emerald-950 font-mono mt-0.5 tabular-nums">
                                            {rt.no_hp_ketua || '-'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] text-emerald-950/55 font-bold uppercase tracking-wider">
                                            Sekretariat
                                        </p>
                                        <p
                                            className="text-xs font-semibold text-emerald-950/75 truncate mt-0.5"
                                            title={rt.alamat_sekretariat || '-'}
                                        >
                                            {rt.alamat_sekretariat || '-'}
                                        </p>
                                    </div>
                                </div>

                                {/* Data Warga & KK */}
                                <div className="grid grid-cols-2 border-y border-emerald-950/10 bg-emerald-50/30">
                                    <div className="p-3 text-center border-r border-emerald-950/10">
                                        <p className="text-[10px] font-bold text-emerald-950/55 uppercase tracking-wider mb-0.5">
                                            Warga
                                        </p>
                                        <p className="font-black text-emerald-950 text-lg tabular-nums">
                                            {rt.warga_count || 0}
                                        </p>
                                    </div>
                                    <div className="p-3 text-center">
                                        <p className="text-[10px] font-bold text-emerald-950/55 uppercase tracking-wider mb-0.5">
                                            KK
                                        </p>
                                        <p className="font-black text-emerald-950 text-lg tabular-nums">
                                            {rt.kk_count || 0}
                                        </p>
                                    </div>
                                </div>

                                {/* Iuran Info */}
                                <div className="grid grid-cols-2 gap-2.5 p-4 bg-white">
                                    <div className="bg-emerald-50/60 rounded-2xl p-2.5 border border-emerald-200/80 text-center">
                                        <p className="text-[9px] font-bold text-emerald-700 uppercase tracking-wider mb-0.5">
                                            Iuran KK
                                        </p>
                                        <p className="font-black text-emerald-950 text-xs sm:text-sm tabular-nums">
                                            {fmt(rt.iuran_kk)}
                                        </p>
                                    </div>
                                    <div className="bg-emerald-50/60 rounded-2xl p-2.5 border border-emerald-200/80 text-center">
                                        <p className="text-[9px] font-bold text-emerald-700 uppercase tracking-wider mb-0.5">
                                            Iuran Kos
                                        </p>
                                        <p className="font-black text-emerald-950 text-xs sm:text-sm tabular-nums">
                                            {fmt(rt.iuran_kos)}
                                        </p>
                                    </div>
                                </div>

                                {/* Tombol Aksi */}
                                <div className="p-4 pt-0 bg-white flex gap-2 mt-auto">
                                    <Link
                                        href={`/admin/rt/${rt.id}`}
                                        className="flex-1 text-center px-3 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-colors"
                                    >
                                        Detail
                                    </Link>
                                    <Link
                                        href={`/admin/rt/${rt.id}/edit`}
                                        className="px-4 py-2.5 bg-emerald-50 text-emerald-950 border border-emerald-950/15 rounded-full text-xs font-bold hover:bg-emerald-100 transition-colors"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setShowDelete(rt)}
                                        className="px-4 py-2.5 bg-emerald-950 text-white rounded-full text-xs font-bold hover:bg-emerald-900 transition-colors cursor-pointer"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ═══ MODAL HAPUS ═══ */}
            {showDelete && (
                <div className="opbm-dialog fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-emerald-950/10 text-emerald-950">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white flex items-center justify-center mx-auto mb-4 font-black text-lg">
                            !
                        </div>
                        <h3 className="text-xl font-black text-emerald-950 text-center mb-2 tracking-tight">
                            Hapus Data RT?
                        </h3>
                        <p className="text-sm text-emerald-950/70 text-center leading-relaxed mb-6 font-medium">
                            Apakah Anda yakin ingin menghapus{' '}
                            <strong className="text-emerald-950">{showDelete.nama_rt}</strong>? Seluruh data akun &amp; warga terkait akan dihapus permanen.
                        </p>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setShowDelete(null)}
                                className="flex-1 px-4 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => handleDelete(showDelete.id)}
                                className="flex-1 px-4 py-2.5 bg-emerald-950 hover:bg-emerald-900 disabled:opacity-50 text-white rounded-full text-xs md:text-sm font-bold transition-colors cursor-pointer"
                            >
                                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

AdminRtIndex.layout = (page) => <AppLayout title="Data RT">{page}</AppLayout>;