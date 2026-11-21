import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage, router, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function PengurusIndex({ pengurus = [] }) {
    const { flash } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [showDelete, setShowDelete] = useState(null);
    const [showEdit, setShowEdit] = useState(null);
    const [showReset, setShowReset] = useState(null);

    const listPengurus = Array.isArray(pengurus) ? pengurus : [];

    // --- FORM TAMBAH ---
    const tambahForm = useForm({
        nama: '',
        email: '',
        no_hp: '',
        jabatan: 'bendahara',
        password: '',
    });

    // --- FORM EDIT ---
    const editForm = useForm({
        nama: '',
        email: '',
        no_hp: '',
        jabatan: '',
    });

    // --- FORM RESET PASSWORD ---
    const resetForm = useForm({
        password: '',
    });

    const submitTambah = (e) => {
        e.preventDefault();
        tambahForm.post('/bendahara/pengurus', {
            preserveScroll: true,
            onSuccess: () => {
                setShowModal(false);
                tambahForm.reset();
            },
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!showEdit) return;
        editForm.put(`/bendahara/pengurus/${showEdit.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowEdit(null);
                editForm.reset();
            },
        });
    };

    const submitReset = (e) => {
        e.preventDefault();
        if (!showReset) return;
        resetForm.post(`/bendahara/pengurus/${showReset.id}/reset-password`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowReset(null);
                resetForm.reset();
            },
        });
    };

    const handleDelete = (id) => {
        router.delete(`/bendahara/pengurus/${id}`, {
            preserveScroll: true,
            onSuccess: () => setShowDelete(null),
        });
    };

    const openTambah = () => {
        tambahForm.clearErrors();
        setShowModal(true);
    };

    const openEdit = (p) => {
        editForm.clearErrors();
        editForm.setData({
            nama: p.nama || '',
            email: p.email || '',
            no_hp: p.no_hp || '',
            jabatan: p.role || 'bendahara',
        });
        setShowEdit(p);
    };

    const openReset = (p) => {
        resetForm.clearErrors();
        resetForm.reset();
        setShowReset(p);
    };

    const getJabatanColor = (jabatan) => {
        switch (jabatan) {
            case 'admin':
                return 'bg-emerald-950 text-white border-emerald-950';
            case 'bendahara':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'sekretaris':
                return 'bg-emerald-50/75 text-emerald-950 border-emerald-950/15';
            case 'petugas_cash':
                return 'bg-white text-emerald-950 border-emerald-950/15';
            default:
                return 'bg-emerald-50/40 text-emerald-950/75 border-emerald-950/10';
        }
    };

    const getJabatanLabel = (jabatan) => {
        switch (jabatan) {
            case 'bendahara':
                return 'Bendahara';
            case 'sekretaris':
                return 'Sekretaris';
            case 'petugas_cash':
                return 'Penagih Cash';
            case 'admin':
                return 'Ketua RT';
            default:
                return jabatan || '-';
        }
    };

    return (
        <>
            <Head title="Data Pengurus RT" />
            <div className="space-y-6 max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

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

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Manajemen Akses Pengurus
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                Pengurus <span className="text-emerald-300">RT</span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Kelola akun Bendahara, Sekretaris, dan Penagih Cash RT Anda.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openTambah}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                        >
                            + Tambah Pengurus
                        </button>
                    </div>
                </div>

                {/* ═══ TABEL PENGURUS ═══ */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-emerald-950">Daftar Pengurus</h2>
                        <span className="text-xs font-bold text-emerald-950/60 tabular-nums">
                            {listPengurus.length} akun
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left min-w-[720px]">
                            <thead className="bg-white border-b border-emerald-950/10">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold text-emerald-950/60 uppercase tracking-wider text-[11px]">
                                        Nama / Email
                                    </th>
                                    <th className="px-6 py-3.5 font-bold text-emerald-950/60 uppercase tracking-wider text-[11px]">
                                        No HP (Login)
                                    </th>
                                    <th className="px-6 py-3.5 font-bold text-emerald-950/60 uppercase tracking-wider text-[11px] text-center">
                                        Jabatan
                                    </th>
                                    <th className="px-6 py-3.5 font-bold text-emerald-950/60 uppercase tracking-wider text-[11px] text-center">
                                        Status
                                    </th>
                                    <th className="px-6 py-3.5 font-bold text-emerald-950/60 uppercase tracking-wider text-[11px] text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-950/10">
                                {listPengurus.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12">
                                            <p className="text-emerald-950 font-bold text-sm">
                                                Belum ada data pengurus.
                                            </p>
                                            <p className="text-emerald-950/60 text-xs mt-1">
                                                Klik &ldquo;+ Tambah Pengurus&rdquo; untuk mendaftarkan akun baru.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    listPengurus.map((p) => {
                                        const isAktif = p.status === 'AKTIF';
                                        return (
                                            <tr
                                                key={p.id}
                                                className="hover:bg-emerald-50/35 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black shrink-0">
                                                            {String(p.nama || '?').charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="font-bold text-emerald-950 block truncate">
                                                                {p.nama}
                                                            </span>
                                                            <span className="text-xs text-emerald-950/60 truncate block">
                                                                {p.email || 'Tidak ada email'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-emerald-950/80 text-xs tabular-nums whitespace-nowrap">
                                                    {p.no_hp}
                                                </td>
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    <span
                                                        className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${getJabatanColor(
                                                            p.role
                                                        )}`}
                                                    >
                                                        {getJabatanLabel(p.role)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    {isAktif ? (
                                                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 text-rose-900 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full text-xs font-bold">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                                            Nonaktif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex justify-end gap-1.5">
                                                        <Link
                                                            href={`/bendahara/pengurus/${p.id}`}
                                                            className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-full text-xs font-bold transition-colors"
                                                        >
                                                            Detail
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(p)}
                                                            className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openReset(p)}
                                                            className="bg-emerald-50/60 text-emerald-950 hover:bg-emerald-100 border border-emerald-950/15 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            Reset PW
                                                        </button>
                                                        {p.role !== 'admin' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowDelete(p)}
                                                                className="bg-rose-50 text-rose-900 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                                                            >
                                                                Hapus
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ═══ MODAL TAMBAH ═══ */}
            {showModal && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 text-white">
                            <h3 className="font-black text-lg">Tambah Akun Pengurus</h3>
                            <p className="text-emerald-200 text-xs mt-0.5">
                                Daftarkan pengurus baru beserta kredensial login
                            </p>
                        </div>
                        <form onSubmit={submitTambah} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    value={tambahForm.data.nama}
                                    onChange={(e) => tambahForm.setData('nama', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    required
                                />
                                {tambahForm.errors.nama && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {tambahForm.errors.nama}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Alamat Email
                                </label>
                                <input
                                    type="email"
                                    value={tambahForm.data.email}
                                    onChange={(e) => tambahForm.setData('email', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    placeholder="email@contoh.com"
                                />
                                {tambahForm.errors.email && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {tambahForm.errors.email}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Jabatan *
                                </label>
                                <select
                                    value={tambahForm.data.jabatan}
                                    onChange={(e) => tambahForm.setData('jabatan', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none cursor-pointer"
                                    required
                                >
                                    <option value="bendahara">Bendahara</option>
                                    <option value="sekretaris">Sekretaris</option>
                                    <option value="petugas_cash">Penagih Cash</option>
                                </select>
                                {tambahForm.errors.jabatan && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {tambahForm.errors.jabatan}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    No HP (Login) *
                                </label>
                                <input
                                    type="text"
                                    value={tambahForm.data.no_hp}
                                    onChange={(e) => tambahForm.setData('no_hp', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-mono font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none tabular-nums"
                                    required
                                />
                                {tambahForm.errors.no_hp && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {tambahForm.errors.no_hp}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Password Awal *
                                </label>
                                <input
                                    type="password"
                                    value={tambahForm.data.password}
                                    onChange={(e) => tambahForm.setData('password', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    required
                                />
                                {tambahForm.errors.password && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {tambahForm.errors.password}
                                    </p>
                                )}
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={tambahForm.processing}
                                    className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {tambahForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL EDIT ═══ */}
            {showEdit && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 text-white">
                            <h3 className="font-black text-lg">Edit Data Pengurus</h3>
                            <p className="text-emerald-200 text-xs mt-0.5">{showEdit.nama}</p>
                        </div>
                        <form onSubmit={submitEdit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    value={editForm.data.nama}
                                    onChange={(e) => editForm.setData('nama', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    required
                                />
                                {editForm.errors.nama && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {editForm.errors.nama}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Alamat Email
                                </label>
                                <input
                                    type="email"
                                    value={editForm.data.email}
                                    onChange={(e) => editForm.setData('email', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    placeholder="email@contoh.com"
                                />
                                {editForm.errors.email && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {editForm.errors.email}
                                    </p>
                                )}
                            </div>
                            {showEdit.role !== 'admin' && (
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                        Jabatan *
                                    </label>
                                    <select
                                        value={editForm.data.jabatan}
                                        onChange={(e) => editForm.setData('jabatan', e.target.value)}
                                        className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none cursor-pointer"
                                        required
                                    >
                                        <option value="bendahara">Bendahara</option>
                                        <option value="sekretaris">Sekretaris</option>
                                        <option value="petugas_cash">Penagih Cash</option>
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    No HP (Login) *
                                </label>
                                <input
                                    type="text"
                                    value={editForm.data.no_hp}
                                    onChange={(e) => editForm.setData('no_hp', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-mono font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none tabular-nums"
                                    required
                                />
                                {editForm.errors.no_hp && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {editForm.errors.no_hp}
                                    </p>
                                )}
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowEdit(null)}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL RESET PASSWORD ═══ */}
            {showReset && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 text-white">
                            <h3 className="font-black text-lg">Reset Password</h3>
                            <p className="text-emerald-200 text-xs mt-0.5">Pengurus: {showReset.nama}</p>
                        </div>
                        <form onSubmit={submitReset} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Password Baru *
                                </label>
                                <input
                                    type="text"
                                    value={resetForm.data.password}
                                    onChange={(e) => resetForm.setData('password', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-mono font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    placeholder="Min 8 karakter"
                                    required
                                />
                                {resetForm.errors.password && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">
                                        {resetForm.errors.password}
                                    </p>
                                )}
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowReset(null)}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetForm.processing}
                                    className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {resetForm.processing ? 'Memproses...' : 'Reset Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL HAPUS ═══ */}
            {showDelete && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-rose-900 px-6 py-4 text-white">
                            <h3 className="font-black text-base">Konfirmasi Hapus</h3>
                        </div>
                        <div className="p-6 text-center">
                            <h4 className="font-extrabold text-lg text-emerald-950">Hapus Pengurus?</h4>
                            <p className="text-xs md:text-sm text-emerald-950/70 mt-2">
                                Yakin ingin menghapus akun <strong>{showDelete.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
                            </p>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowDelete(null)}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(showDelete.id)}
                                    className="flex-1 bg-rose-900 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-rose-800 transition-colors cursor-pointer"
                                >
                                    Ya, Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

PengurusIndex.layout = (page) => <AppLayout title="Pengurus RT">{page}</AppLayout>;