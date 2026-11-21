import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function KeluargaEdit({ keluarga }) {
    const { data, setData, put, processing, errors } = useForm({
        nama_kk: keluarga?.nama_kk || '',
        tipe_keluarga: keluarga?.tipe_keluarga || 'BIASA',
        alamat: keluarga?.alamat || '',
        rw: keluarga?.rw || '',
        no_hp: keluarga?.no_hp || '',
        catatan: keluarga?.catatan || '',
        status: keluarga?.status || 'AKTIF',
    });

    const submit = (e) => {
        e.preventDefault();
        put(`/bendahara/keluarga/${keluarga.id}`);
    };

    const tipeOptions = [
        { value: 'BIASA', label: 'Rumah Biasa', desc: 'KK Domestik' },
        { value: 'RUMAH_KOS', label: 'Rumah Kos', desc: 'Unit Rumah Kos' },
        { value: 'PELAKU_USAHA', label: 'Pelaku Usaha', desc: 'UMKM / Toko / Warung' },
    ];

    return (
        <>
            <Head title={`Edit KK - ${keluarga?.nama_kk || ''}`} />
            <div className="space-y-6 max-w-3xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                <div>
                    <Link
                        href={`/bendahara/keluarga/${keluarga.id}`}
                        className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-colors"
                    >
                        Kembali ke Detail
                    </Link>
                    <h1 className="text-2xl md:text-3xl font-black text-emerald-950 mt-4">
                        Edit Data <span className="text-emerald-700">{keluarga?.nama_kk}</span>
                    </h1>
                    <p className="text-sm text-emerald-950/65 mt-1">
                        Perbarui informasi, tipe warga/usaha, dan status keluarga.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                        <h2 className="text-base font-extrabold text-emerald-950">Form Edit Data</h2>
                    </div>

                    <div className="p-6 md:p-8 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* NIK KK (Read Only) */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    NIK Kartu Keluarga (Tidak bisa diubah)
                                </label>
                                <input
                                    type="text"
                                    value={keluarga?.nik_kk || ''}
                                    disabled
                                    className="w-full px-4 py-3 font-mono text-base tracking-widest border border-emerald-950/10 rounded-2xl bg-emerald-50/40 text-emerald-950/50 cursor-not-allowed"
                                />
                            </div>

                            {/* Nama KK */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Nama Kepala Keluarga / Pemilik Usaha *
                                </label>
                                <input
                                    type="text"
                                    value={data.nama_kk}
                                    onChange={(e) => setData('nama_kk', e.target.value)}
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm font-medium text-emerald-950"
                                />
                                {errors.nama_kk && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.nama_kk}</p>
                                )}
                            </div>

                            {/* Tipe Keluarga / Usaha */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Tipe Tempat Tinggal / Usaha *
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {tipeOptions.map((opt) => {
                                        const active = data.tipe_keluarga === opt.value;
                                        return (
                                            <label
                                                key={opt.value}
                                                className={`cursor-pointer border-2 rounded-2xl p-4 text-center transition-all ${
                                                    active
                                                        ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950 shadow-xs'
                                                        : 'border-emerald-950/10 hover:bg-emerald-50/30 text-emerald-950/75'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    value={opt.value}
                                                    checked={active}
                                                    onChange={(e) => setData('tipe_keluarga', e.target.value)}
                                                    className="hidden"
                                                />
                                                <span className="block text-sm font-extrabold">{opt.label}</span>
                                                <span className="block text-[11px] text-emerald-950/60 mt-0.5">
                                                    {opt.desc}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.tipe_keluarga && (
                                    <p className="mt-2 text-xs text-rose-900 font-bold">{errors.tipe_keluarga}</p>
                                )}
                            </div>

                            {/* Alamat */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Alamat Lengkap *
                                </label>
                                <textarea
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors resize-none text-sm font-medium text-emerald-950"
                                />
                                {errors.alamat && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.alamat}</p>
                                )}
                            </div>

                            {/* No HP & RW */}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    No HP
                                </label>
                                <input
                                    type="text"
                                    value={data.no_hp}
                                    onChange={(e) => setData('no_hp', e.target.value)}
                                    className="w-full px-4 py-3 font-mono border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm text-emerald-950"
                                />
                                {errors.no_hp && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.no_hp}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    RW
                                </label>
                                <input
                                    type="text"
                                    value={data.rw}
                                    onChange={(e) => setData('rw', e.target.value)}
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm text-emerald-950"
                                />
                                {errors.rw && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.rw}</p>
                                )}
                            </div>

                            {/* Status Keluarga */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Status *
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors font-bold text-sm text-emerald-950 cursor-pointer"
                                >
                                    <option value="AKTIF">AKTIF (Tinggal / Beroperasi di RT)</option>
                                    <option value="NONAKTIF">NONAKTIF</option>
                                    <option value="PINDAH">PINDAH (Keluar RT)</option>
                                </select>
                                {errors.status && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.status}</p>
                                )}
                            </div>

                            {/* Catatan / Detail Usaha */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    {data.tipe_keluarga === 'PELAKU_USAHA'
                                        ? 'Nama / Jenis Usaha & Catatan (Opsional)'
                                        : 'Catatan Tambahan (Opsional)'}
                                </label>
                                <input
                                    type="text"
                                    value={data.catatan}
                                    onChange={(e) => setData('catatan', e.target.value)}
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm text-emerald-950"
                                    placeholder={
                                        data.tipe_keluarga === 'PELAKU_USAHA'
                                            ? 'Contoh: Warung makan / toko kelontong / bengkel motor'
                                            : 'Opsional...'
                                    }
                                />
                                {errors.catatan && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.catatan}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="px-6 py-4 border-t border-emerald-950/10 bg-emerald-50/30 flex flex-col sm:flex-row gap-3 sm:justify-end">
                        <Link
                            href={`/bendahara/keluarga/${keluarga.id}`}
                            className="px-6 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-white transition-colors text-center"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-7 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors cursor-pointer"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

KeluargaEdit.layout = (page) => <AppLayout title="Edit Data Keluarga">{page}</AppLayout>;