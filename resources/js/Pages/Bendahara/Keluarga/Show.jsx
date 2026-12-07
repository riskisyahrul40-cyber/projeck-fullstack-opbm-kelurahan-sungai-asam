import Pilihan from '@/Components/Pilihan';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function KeluargaShow({ keluarga, canResetPassword, anggotaDenganAkun }) {
    const [showModalAnggota, setShowModalAnggota] = useState(false);
    const [showDeleteAnggota, setShowDeleteAnggota] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        nik: '',
        nama: '',
        hubungan: 'ISTRI',
        tgl_lahir: '',
    });

    const anggota = keluarga?.anggota || [];

    const openModalAnggota = () => {
        clearErrors();
        setShowModalAnggota(true);
    };

    const closeModalAnggota = () => {
        clearErrors();
        setShowModalAnggota(false);
    };

    const submitAnggota = (e) => {
        e.preventDefault();
        post(`/bendahara/keluarga/${keluarga.id}/anggota`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowModalAnggota(false);
                reset();
            },
        });
    };

    const hapusAnggota = (id) => {
        router.delete(`/bendahara/anggota/${id}`, {
            preserveScroll: true,
            onSuccess: () => setShowDeleteAnggota(null),
        });
    };

    const labelHubungan = {
        KEPALA_KELUARGA: 'Kepala Keluarga',
        ISTRI: 'Istri',
        SUAMI: 'Suami',
        ANAK: 'Anak',
        ORANG_TUA: 'Orang Tua',
        LAINNYA: 'Lainnya',
    };

    const labelTipe =
        keluarga?.tipe_keluarga === 'RUMAH_KOS'
            ? 'Rumah Kos'
            : keluarga?.tipe_keluarga === 'PELAKU_USAHA'
            ? 'Pelaku Usaha'
            : 'KK Biasa';

    return (
        <>
            <Head title={`Detail KK - ${keluarga?.nama_kk || ''}`} />
            <div className="space-y-6 max-w-5xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* Flash Messages */}

                {/* Back Button */}
                <Link
                    href="/bendahara/keluarga"
                    className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-colors"
                >
                    Kembali ke Data Warga
                </Link>

                {/* Header Card KK */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-5">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-white/15 border border-white/15 flex items-center justify-center text-white text-3xl font-black shrink-0">
                            {keluarga?.nama_kk?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap gap-2 items-center mb-1.5">
                                <span className="bg-emerald-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                                    {labelTipe}
                                </span>
                                <span className="bg-white/10 text-emerald-200 border border-white/15 text-xs px-3 py-1 rounded-full font-bold">
                                    {keluarga?.status || 'AKTIF'}
                                </span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white truncate">
                                {keluarga?.nama_kk}
                            </h1>
                            <p className="text-emerald-200 text-xs md:text-sm font-mono mt-1 tabular-nums">
                                NIK: {keluarga?.nik_kk}
                            </p>
                        </div>
                        <Link
                            href={`/bendahara/keluarga/${keluarga.id}/edit`}
                            className="bg-white text-emerald-950 hover:bg-emerald-50 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors shrink-0 text-center"
                        >
                            Edit Data
                        </Link>
                    </div>
                </div>

                {/* Info KK */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-emerald-950">Informasi Keluarga / Usaha</h2>
                        <span className="text-xs font-bold text-emerald-700">{labelTipe}</span>
                    </div>
                    <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                NIK KK
                            </p>
                            <p className="font-mono font-bold text-emerald-950 text-sm tabular-nums">
                                {keluarga?.nik_kk}
                            </p>
                        </div>
                        <div>
                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                Nama KK / Pemilik
                            </p>
                            <p className="font-bold text-emerald-950 text-sm">{keluarga?.nama_kk}</p>
                        </div>
                        <div>
                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                No HP
                            </p>
                            <p className="font-mono font-bold text-emerald-950 text-sm tabular-nums">
                                {keluarga?.no_hp || '-'}
                            </p>
                        </div>
                        <div>
                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                RW
                            </p>
                            <p className="font-bold text-emerald-950 text-sm">{keluarga?.rw || '-'}</p>
                        </div>
                        <div className="md:col-span-2">
                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                Alamat
                            </p>
                            <p className="font-semibold text-emerald-950 text-sm">{keluarga?.alamat}</p>
                        </div>
                        {keluarga?.catatan && (
                            <div className="md:col-span-2 bg-emerald-50/40 border border-emerald-950/10 rounded-2xl p-4">
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    {keluarga?.tipe_keluarga === 'PELAKU_USAHA'
                                        ? 'Detail Usaha / Catatan'
                                        : 'Catatan'}
                                </p>
                                <p className="font-semibold text-emerald-950 text-sm">{keluarga.catatan}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Daftar Anggota */}
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                Anggota Keluarga
                            </h2>
                            <p className="text-xs text-emerald-950/60 mt-0.5 tabular-nums">
                                {anggota.length} orang terdaftar
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={openModalAnggota}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
                        >
                            + Tambah Anggota
                        </button>
                    </div>

                    {anggota.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-emerald-950 font-extrabold text-base">Belum ada anggota terdaftar</p>
                            <p className="text-xs text-emerald-950/60 mt-1">
                                Klik tombol &ldquo;+ Tambah Anggota&rdquo; untuk menambahkan anggota keluarga.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-emerald-950/10">
                            {anggota.map((a) => {
                                const isKepala = a.peran === 'KEPALA_KELUARGA';
                                return (
                                    <div
                                        key={a.id}
                                        className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between hover:bg-emerald-50/30 transition-colors gap-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-base shrink-0 ${
                                                    isKepala ? 'bg-emerald-950' : 'bg-emerald-600'
                                                }`}
                                            >
                                                {a.nama?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-emerald-950 text-sm md:text-base">
                                                    {a.nama}
                                                </p>
                                                <div className="flex flex-wrap gap-2 mt-1 text-xs">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full font-bold border ${
                                                            isKepala
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                : 'bg-white text-emerald-950 border-emerald-950/15'
                                                        }`}
                                                    >
                                                        {labelHubungan[a.hubungan] || a.hubungan}
                                                    </span>
                                                    <span className="font-mono text-emerald-950/70 bg-emerald-50/60 border border-emerald-950/10 px-2.5 py-0.5 rounded-full tabular-nums">
                                                        NIK: {a.nik}
                                                    </span>
                                                    {a.tgl_lahir && (
                                                        <span className="text-emerald-950/70 bg-emerald-50/60 border border-emerald-950/10 px-2.5 py-0.5 rounded-full">
                                                            Lahir: {new Date(a.tgl_lahir).toLocaleDateString('id-ID')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {canResetPassword && anggotaDenganAkun.includes(a.id) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (window.confirm(`Identitas ${a.nama} sudah diperiksa. Atur ulang kata sandinya?`)) {
                                                        router.post(`/bendahara/keluarga/${keluarga.id}/reset-password`, { anggota_id: a.id }, { preserveScroll: true });
                                                    }
                                                }}
                                                className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                                            >
                                                Reset Kata Sandi
                                            </button>
                                        )}
                                        {!isKepala && (
                                            <button
                                                type="button"
                                                onClick={() => setShowDeleteAnggota(a)}
                                                className="px-4 py-2 bg-rose-50 text-rose-900 border border-rose-200 rounded-full text-xs font-bold hover:bg-rose-100 transition-colors w-full md:w-auto cursor-pointer"
                                            >
                                                Hapus Anggota
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* ═══ MODAL TAMBAH ANGGOTA ═══ */}
            {showModalAnggota && (
                <div className="opbm-dialog fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 text-white">
                            <h3 className="font-black text-lg">Tambah Anggota Keluarga</h3>
                            <p className="text-emerald-200 text-xs mt-1">KK: {keluarga?.nama_kk}</p>
                        </div>
                        <form onSubmit={submitAnggota} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    NIK Anggota *
                                </label>
                                <input
                                    type="text"
                                    value={data.nik}
                                    onChange={(e) =>
                                        setData('nik', e.target.value.replace(/\D/g, '').slice(0, 16))
                                    }
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm font-mono bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    placeholder="16 digit NIK"
                                    maxLength={16}
                                    required
                                />
                                {errors.nik && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">{errors.nik}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    placeholder="Sesuai KTP"
                                    required
                                />
                                {errors.nama && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">{errors.nama}</p>
                                )}
                            </div>
                            <div>
                                <Pilihan
                                    label="Hubungan Keluarga *"
                                    value={data.hubungan}
                                    onChange={(nilai) => setData('hubungan', nilai)}
                                    required
                                >
                                    <option value="ISTRI">Istri</option>
                                    <option value="SUAMI">Suami</option>
                                    <option value="ANAK">Anak</option>
                                    <option value="ORANG_TUA">Orang Tua</option>
                                    <option value="LAINNYA">Lainnya</option>
                                </Pilihan>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                    Tanggal Lahir
                                </label>
                                <input
                                    type="date"
                                    value={data.tgl_lahir}
                                    onChange={(e) => setData('tgl_lahir', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl p-3 text-sm bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                />
                                {errors.tgl_lahir && (
                                    <p className="text-xs text-rose-900 font-bold mt-1">{errors.tgl_lahir}</p>
                                )}
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={closeModalAnggota}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Anggota'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL HAPUS ANGGOTA ═══ */}
            {showDeleteAnggota && (
                <div className="opbm-dialog fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center border border-emerald-950/10 text-emerald-950">
                        <div className="w-12 h-12 rounded-2xl bg-rose-900 text-white flex items-center justify-center mx-auto mb-4 font-black text-lg">
                            !
                        </div>
                        <h3 className="font-black text-lg text-emerald-950">Hapus Anggota?</h3>
                        <p className="text-sm text-emerald-950/65 mt-2">
                            Yakin ingin menghapus <strong className="text-emerald-950">{showDeleteAnggota.nama}</strong> dari KK ini?
                        </p>
                        <div className="flex gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowDeleteAnggota(null)}
                                className="flex-1 px-4 py-2.5 border border-emerald-950/15 text-emerald-950 rounded-full font-bold text-xs md:text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() => hapusAnggota(showDeleteAnggota.id)}
                                className="flex-1 bg-rose-900 text-white px-4 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md hover:bg-rose-800 transition-colors cursor-pointer"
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

KeluargaShow.layout = (page) => <AppLayout title="Detail Keluarga">{page}</AppLayout>;
