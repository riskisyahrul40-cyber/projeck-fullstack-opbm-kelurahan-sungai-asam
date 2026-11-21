import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useMemo } from 'react';

export default function KeluargaCreate() {
    const initialTipe = useMemo(() => {
        if (typeof window === 'undefined') return 'BIASA';
        const params = new URLSearchParams(window.location.search);
        const t = String(params.get('tipe') || '').toUpperCase();
        if (['BIASA', 'RUMAH_KOS', 'PELAKU_USAHA'].includes(t)) return t;
        return 'BIASA';
    }, []);

    const { data, setData, post, processing, errors } = useForm({
        nik: '',
        nama: '',
        tipe_keluarga: initialTipe,
        alamat: '',
        rw: '',
        no_hp: '',
        email: '',
        catatan: '',
        kepala_tgl_lahir: '',
    });

    const [cekNik, setCekNik] = useState(null);
    const [loadingCek, setLoadingCek] = useState(false);

    const checkNik = async (nik) => {
        if (nik.length !== 16) {
            setCekNik(null);
            return;
        }
        setLoadingCek(true);
        try {
            const res = await fetch(`/bendahara/keluarga/cek-nik?nik=${nik}`);
            const json = await res.json();
            setCekNik(json);
        } catch (e) {
            setCekNik({ status: 'ERROR', message: 'Gagal cek NIK' });
        } finally {
            setLoadingCek(false);
        }
    };

    const handleNikChange = (v) => {
        const nik = v.replace(/\D/g, '').slice(0, 16);
        setData('nik', nik);
        checkNik(nik);
    };

    const submit = (e) => {
        e.preventDefault();
        post('/bendahara/keluarga');
    };

    const tipeOptions = [
        { value: 'BIASA', label: 'Rumah Biasa', desc: 'KK Domestik' },
        { value: 'RUMAH_KOS', label: 'Rumah Kos', desc: 'Unit Rumah Kos' },
        { value: 'PELAKU_USAHA', label: 'Pelaku Usaha', desc: 'UMKM / Toko / Warung' },
    ];

    const CekNikResult = ({ result, loading }) => {
        if (loading) {
            return (
                <div className="mt-2.5 text-xs text-emerald-700 font-bold bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
                    Mengecek NIK ke database...
                </div>
            );
        }
        if (!result) return null;

        if (result.status === 'TERSEDIA') {
            return (
                <div className="mt-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
                    <p className="text-xs font-extrabold text-emerald-700">NIK Tersedia</p>
                    <p className="text-xs text-emerald-950/75 font-medium mt-0.5">{result.message}</p>
                </div>
            );
        }

        if (result.status === 'TERDAFTAR_KK' || result.status === 'TERDAFTAR_ANGGOTA') {
            const d = result.data || {};
            const isSamaRt = Boolean(d.sama_rt);

            return (
                <div
                    className={`mt-2.5 border rounded-2xl p-4 ${
                        isSamaRt
                            ? 'bg-emerald-50/70 border-emerald-950/15 text-emerald-950'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                >
                    <p className="text-xs font-extrabold">
                        {isSamaRt ? 'NIK sudah terdaftar di RT ini' : 'NIK terdaftar di RT lain'}
                    </p>
                    <div className="mt-1.5 text-xs space-y-1 font-medium opacity-90">
                        <p>
                            <strong>Nama:</strong> {d.nama || '-'}
                        </p>
                        {d.nama_kk && d.nama_kk !== d.nama && (
                            <p>
                                <strong>Kepala KK:</strong> {d.nama_kk}
                            </p>
                        )}
                        {d.hubungan && (
                            <p>
                                <strong>Hubungan:</strong> {String(d.hubungan).replace('_', ' ')}
                            </p>
                        )}
                        <p>
                            <strong>RT:</strong> {d.rt || '-'} {d.rw ? `/ ${d.rw}` : ''}
                        </p>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <>
            <Head title="Tambah Warga & Pelaku Usaha" />
            <div className="space-y-6 max-w-4xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HEADER SECTION ═══ */}
                <div>
                    <Link
                        href="/bendahara/keluarga"
                        className="inline-flex items-center gap-2 bg-white border border-emerald-950/15 text-emerald-950 hover:bg-emerald-50 px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-colors"
                    >
                        Kembali ke Data Warga
                    </Link>

                    <h1 className="text-2xl md:text-3xl font-black text-emerald-950 tracking-tight mt-4">
                        Tambah Warga &amp; <span className="text-emerald-700">Pelaku Usaha</span>
                    </h1>
                    <p className="text-sm text-emerald-950/65 mt-1 font-medium">
                        Isi data kepala keluarga atau pelaku usaha. Setelah tersimpan, Anda dapat mengelola anggota keluarga di halaman detail.
                    </p>
                </div>

                {/* ═══ KOTAK INFORMASI ALUR ═══ */}
                <div className="bg-emerald-50/75 border border-emerald-200 rounded-3xl p-5 md:p-6 shadow-xs">
                    <p className="font-extrabold text-emerald-950 text-sm md:text-base">
                        Alur Pendataan Warga &amp; Pelaku Usaha
                    </p>
                    <ul className="text-xs md:text-sm text-emerald-950/75 mt-2 space-y-1 font-medium list-disc list-inside">
                        <li>Isi NIK (16 digit), Nama, dan pilih tipe (<strong>Rumah Biasa</strong>, <strong>Rumah Kos</strong>, atau <strong>Pelaku Usaha</strong>).</li>
                        <li>Untuk <strong>Pelaku Usaha</strong>, cantumkan jenis/nama usaha pada kolom catatan agar mudah dikenali.</li>
                        <li>Setelah disimpan, Anda diarahkan ke halaman detail untuk menambahkan anggota keluarga.</li>
                    </ul>
                </div>

                {/* ═══ FORM CARD ═══ */}
                <form
                    onSubmit={submit}
                    className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                        <h2 className="text-base font-extrabold text-emerald-950">
                            Form Pendataan Utama
                        </h2>
                    </div>

                    <div className="p-6 md:p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* NIK */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    NIK Kepala Keluarga / Pemilik *
                                </label>
                                <input
                                    type="text"
                                    value={data.nik}
                                    onChange={(e) => handleNikChange(e.target.value)}
                                    placeholder="16 digit NIK"
                                    maxLength={16}
                                    className={`w-full px-4 py-3 font-mono text-base tracking-widest border-2 rounded-2xl outline-none transition-colors bg-emerald-50/30 focus:bg-white font-bold ${
                                        data.nik.length === 16
                                            ? 'border-emerald-600 text-emerald-950'
                                            : 'border-emerald-950/15 focus:border-emerald-600 text-emerald-950'
                                    }`}
                                />
                                <div className="mt-1.5 flex items-center justify-between px-1">
                                    <p className="text-xs font-bold text-emerald-950/50 tabular-nums">
                                        {data.nik.length}/16 digit
                                    </p>
                                    {data.nik.length === 16 && (
                                        <p className="text-xs font-bold text-emerald-700">Lengkap</p>
                                    )}
                                </div>
                                {errors.nik && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.nik}</p>
                                )}
                                <CekNikResult result={cekNik} loading={loadingCek} />
                            </div>

                            {/* Nama */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    placeholder="Sesuai KTP"
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium text-sm"
                                />
                                {errors.nama && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.nama}</p>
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
                                    placeholder="Contoh: Jl. Melati No. 12"
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium resize-none text-sm"
                                />
                                {errors.alamat && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.alamat}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Alamat Email (Opsional)
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="email@contoh.com"
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium text-sm"
                                />
                                <p className="text-xs text-emerald-950/55 mt-1 font-medium">
                                    Email ini dapat digunakan untuk login akun warga bila terdaftar.
                                </p>
                                {errors.email && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.email}</p>
                                )}
                            </div>

                            {/* No HP */}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    No HP (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={data.no_hp}
                                    onChange={(e) => setData('no_hp', e.target.value)}
                                    placeholder="08xxxxxxxxxx"
                                    className="w-full px-4 py-3 font-mono border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium text-sm"
                                />
                                {errors.no_hp && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.no_hp}</p>
                                )}
                            </div>

                            {/* RW */}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    RW (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={data.rw}
                                    onChange={(e) => setData('rw', e.target.value)}
                                    placeholder="RW 05"
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium text-sm"
                                />
                                {errors.rw && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.rw}</p>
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
                                    placeholder={
                                        data.tipe_keluarga === 'PELAKU_USAHA'
                                            ? 'Contoh: Warung makan / toko kelontong / bengkel motor'
                                            : 'Catatan tambahan bila diperlukan...'
                                    }
                                    className="w-full px-4 py-3 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none transition-colors bg-emerald-50/30 focus:bg-white text-emerald-950 font-medium text-sm"
                                />
                                {errors.catatan && (
                                    <p className="mt-1.5 text-xs text-rose-900 font-bold">{errors.catatan}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer Form */}
                    <div className="px-6 py-4 border-t border-emerald-950/10 bg-emerald-50/30 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
                        <Link
                            href="/bendahara/keluarga"
                            className="w-full sm:w-auto px-6 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-white transition-colors text-center"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Data'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

KeluargaCreate.layout = (page) => <AppLayout title="Tambah Warga">{page}</AppLayout>;