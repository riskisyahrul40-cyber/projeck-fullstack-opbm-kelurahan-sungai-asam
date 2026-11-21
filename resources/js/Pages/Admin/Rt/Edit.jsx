import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function AdminRtEdit({ rt }) {
    const { data, setData, put, processing, errors } = useForm({
        kode_rt: rt.kode_rt || '',
        nama_rt: rt.nama_rt || '',
        nama_rw: rt.nama_rw || '',
        alamat_sekretariat: rt.alamat_sekretariat || '',
        no_hp: rt.no_hp || '',
        nama_ketua: rt.nama_ketua || '',
        no_hp_ketua: rt.no_hp_ketua || '',
        email_ketua: rt.email_ketua || '',
        iuran_kk: rt.iuran_kk ?? 20000,
        iuran_kos: rt.iuran_kos ?? 20000,
    });

    const submit = (e) => {
        e.preventDefault();
        put(`/admin/rt/${rt.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`Edit ${rt.nama_rt}`} />
            <div className="space-y-6 max-w-4xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* Tombol Kembali & Judul */}
                <div>
                    <Link
                        href={`/admin/rt/${rt.id}`}
                        className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 hover:border-emerald-600/40 px-4 py-2 rounded-full text-xs md:text-sm font-bold text-emerald-950 transition-colors shadow-xs"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Kembali ke Detail RT
                    </Link>
                    <h1 className="text-2xl md:text-3xl font-black text-emerald-950 tracking-tight mt-4">
                        Edit Data {rt.nama_rt}
                    </h1>
                    <p className="text-xs md:text-sm text-emerald-950/65 mt-1 font-medium">
                        Perbarui informasi wilayah RT, akun Ketua RT, dan tarif iuran sampah.
                    </p>
                </div>

                {/* Form Edit RT */}
                <form onSubmit={submit} className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                Formulir Edit RT
                            </h2>
                            <p className="text-xs text-emerald-950/60 mt-0.5">
                                Kolom bertanda <span className="text-emerald-700 font-bold">*</span> wajib diisi
                            </p>
                        </div>
                        <span className="font-mono text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                            Kode: {rt.kode_rt || '-'}
                        </span>
                    </div>

                    <div className="p-6 md:p-8 space-y-8">

                        {/* ═══ DATA RT ═══ */}
                        <div>
                            <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-widest mb-4">
                                1. Informasi Wilayah RT
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Kode RT <span className="text-emerald-700">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.kode_rt}
                                        onChange={(e) => setData('kode_rt', e.target.value)}
                                        maxLength={10}
                                        className="w-full px-4 py-3 font-mono text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    {errors.kode_rt && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.kode_rt}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Nama RT <span className="text-emerald-700">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nama_rt}
                                        onChange={(e) => setData('nama_rt', e.target.value)}
                                        className="w-full px-4 py-3 text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    {errors.nama_rt && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.nama_rt}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Nama RW
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nama_rw}
                                        onChange={(e) => setData('nama_rw', e.target.value)}
                                        className="w-full px-4 py-3 text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    {errors.nama_rw && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.nama_rw}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        No. HP RT / Sekretariat
                                    </label>
                                    <input
                                        type="text"
                                        value={data.no_hp}
                                        onChange={(e) => setData('no_hp', e.target.value.replace(/\D/g, '').slice(0, 15))}
                                        placeholder="08xxxxxxxxxx"
                                        className="w-full px-4 py-3 font-mono text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    {errors.no_hp && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.no_hp}
                                        </p>
                                    )}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Alamat Sekretariat
                                    </label>
                                    <textarea
                                        value={data.alamat_sekretariat}
                                        onChange={(e) => setData('alamat_sekretariat', e.target.value)}
                                        rows={2}
                                        className="w-full px-4 py-3 text-sm font-medium text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors resize-none"
                                    />
                                    {errors.alamat_sekretariat && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.alamat_sekretariat}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ═══ AKUN KETUA RT ═══ */}
                        <div className="pt-6 border-t border-emerald-950/10">
                            <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-widest mb-4">
                                2. Akun Ketua RT
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Nama Lengkap Ketua RT <span className="text-emerald-700">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nama_ketua}
                                        onChange={(e) => setData('nama_ketua', e.target.value)}
                                        className="w-full px-4 py-3 text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    {errors.nama_ketua && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.nama_ketua}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        No. HP Ketua RT <span className="text-emerald-700">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.no_hp_ketua}
                                        onChange={(e) => setData('no_hp_ketua', e.target.value.replace(/\D/g, '').slice(0, 15))}
                                        className="w-full px-4 py-3 font-mono text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    <p className="mt-1.5 text-xs text-emerald-950/60">
                                        Dapat digunakan untuk login Ketua RT.
                                    </p>
                                    {errors.no_hp_ketua && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.no_hp_ketua}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Email Ketua RT <span className="text-emerald-950/45 font-normal normal-case">(Opsional)</span>
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email_ketua}
                                        onChange={(e) => setData('email_ketua', e.target.value)}
                                        placeholder="ketua@contoh.com"
                                        className="w-full px-4 py-3 text-sm font-bold text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                    />
                                    <p className="mt-1.5 text-xs text-emerald-950/60">
                                        Alternatif login menggunakan email.
                                    </p>
                                    {errors.email_ketua && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.email_ketua}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ═══ NOMINAL IURAN ═══ */}
                        <div className="pt-6 border-t border-emerald-950/10">
                            <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-widest mb-4">
                                3. Tarif Iuran Sampah Bulanan
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Iuran KK Biasa <span className="text-emerald-700">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/50 font-bold text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.iuran_kk}
                                            onChange={(e) => setData('iuran_kk', e.target.value)}
                                            min="1000"
                                            step="1000"
                                            className="w-full pl-12 pr-4 py-3 font-mono font-extrabold text-sm text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                        />
                                    </div>
                                    {errors.iuran_kk && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.iuran_kk}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/75 uppercase tracking-wider mb-2">
                                        Iuran Rumah Kos <span className="text-emerald-700">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/50 font-bold text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.iuran_kos}
                                            onChange={(e) => setData('iuran_kos', e.target.value)}
                                            min="1000"
                                            step="1000"
                                            className="w-full pl-12 pr-4 py-3 font-mono font-extrabold text-sm text-emerald-950 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none bg-emerald-50/30 transition-colors"
                                        />
                                    </div>
                                    {errors.iuran_kos && (
                                        <p className="mt-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                                            {errors.iuran_kos}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {errors.error && (
                            <div className="bg-emerald-950 text-white border border-white/10 p-4 rounded-2xl flex items-center gap-3">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                                <p className="text-xs md:text-sm font-bold">{errors.error}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer Aksi */}
                    <div className="px-6 py-5 border-t border-emerald-950/10 bg-emerald-50/35 flex flex-col sm:flex-row gap-3 sm:justify-end">
                        <Link
                            href={`/admin/rt/${rt.id}`}
                            className="px-6 py-3 border border-emerald-950/15 bg-white hover:bg-emerald-50 rounded-full text-xs md:text-sm font-bold text-emerald-950 transition-colors text-center"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-8 py-3 rounded-full text-xs md:text-sm font-bold shadow-md shadow-emerald-950/10 transition-colors cursor-pointer"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminRtEdit.layout = (page) => <AppLayout title="Edit Data RT">{page}</AppLayout>;