import AppLayout from '@/Layouts/AppLayout';
import StatusSetoran from '@/Components/StatusSetoran';
import { rupiahSetoran } from '@/Components/TabelSetoranRt';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function AdminRtShow({ rt }) {
    const [showReset, setShowReset] = useState(false);
    const [copiedText, setCopiedText] = useState('');

    // Form Reset Password
    const { data, setData, post, processing, errors, reset } = useForm({
        password_baru: '',
    });

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const submitReset = (e) => {
        e.preventDefault();
        post(`/admin/rt/${rt.id}/reset-password`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowReset(false);
                reset();
            },
        });
    };

    const handleCopy = (val, label) => {
        if (!val) return;
        navigator.clipboard?.writeText(val);
        setCopiedText(label);
        setTimeout(() => setCopiedText(''), 2000);
    };

    const pengurusList = Array.isArray(rt.pengurus) ? rt.pengurus : [];
    const keluargaList = Array.isArray(rt.keluarga) ? rt.keluarga : [];
    const riwayatSetoran = Array.isArray(rt.riwayat_setoran) ? rt.riwayat_setoran : [];

    return (
        <>
            <Head title={`Detail ${rt.nama_rt}`} />
            <div className="space-y-6 max-w-5xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* Flash Messages */}

                {copiedText && (
                    <div className="bg-emerald-950 text-white px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-2 shadow-md">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        {copiedText} disalin ke clipboard
                    </div>
                )}

                {/* Navigasi Kembali */}
                <div>
                    <Link
                        href="/admin/rt"
                        className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 hover:border-emerald-600/40 px-4 py-2 rounded-full text-xs md:text-sm font-bold text-emerald-950 transition-colors shadow-xs"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Kembali ke Daftar RT
                    </Link>
                </div>

                {/* ═══ HERO HEADER CARD (HIJAU GELAP MEWAH) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 p-6 md:p-9 text-white shadow-xl shadow-emerald-950/15 border border-white/10">
                    <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-emerald-600 text-white flex items-center justify-center shadow-lg font-black text-2xl md:text-3xl shrink-0">
                                {rt.nama_rt?.charAt(0)?.toUpperCase() || 'R'}
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                    <span className="font-mono text-xs font-bold bg-white/10 border border-white/15 px-3 py-0.5 rounded-full text-emerald-200">
                                        {rt.kode_rt || '-'}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-0.5 rounded-full border ${
                                            rt.is_active !== false
                                                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                                                : 'bg-white/10 text-white/75 border-white/15'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                rt.is_active !== false ? 'bg-emerald-400' : 'bg-white/50'
                                            }`}
                                        />
                                        {rt.is_active !== false ? 'AKTIF' : 'NON-AKTIF'}
                                    </span>
                                </div>
                                <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight truncate">
                                    {rt.nama_rt}
                                </h1>
                                <p className="text-white/75 text-xs md:text-sm mt-1 font-medium">
                                    {rt.nama_rw || 'RW tidak dicantumkan'} • Ketua: <strong className="text-white">{rt.nama_ketua || '-'}</strong>
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2.5 shrink-0">
                            <Link
                                href={`/admin/rt/${rt.id}/edit`}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors"
                            >
                                Edit Data RT
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowReset(true)}
                                className="bg-white text-emerald-950 hover:bg-emerald-50 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors cursor-pointer"
                            >
                                Reset Password
                            </button>
                        </div>
                    </div>
                </div>

                {/* ═══ 4 KARTU STATISTIK RINGKAS ═══ */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-wider">Warga</p>
                        <p className="text-3xl font-black text-emerald-950 mt-1.5 tabular-nums">{rt.warga_count || 0}</p>
                        <p className="text-xs text-emerald-950/60 mt-1">Jiwa terdaftar</p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-wider">Kartu Keluarga</p>
                        <p className="text-3xl font-black text-emerald-950 mt-1.5 tabular-nums">{rt.kk_count || 0}</p>
                        <p className="text-xs text-emerald-950/60 mt-1">KK / Kos terdata</p>
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-emerald-950/10 shadow-xs">
                        <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-wider">Rumah Kos</p>
                        <p className="text-3xl font-black text-emerald-950 mt-1.5 tabular-nums">{rt.kos_count ?? 0}</p>
                        <p className="text-xs text-emerald-950/60 mt-1">Unit kos terdaftar</p>
                    </div>

                    <div className="bg-emerald-50/70 rounded-3xl p-5 border border-emerald-200 shadow-xs">
                        <p className="text-[11px] text-emerald-800 font-bold uppercase tracking-wider">Pengurus RT</p>
                        <p className="text-3xl font-black text-emerald-800 mt-1.5 tabular-nums">{rt.pengurus_count || 0}</p>
                        <p className="text-xs text-emerald-900/70 mt-1">Akun pengurus aktif</p>
                    </div>
                </div>

                {/* ═══ GRID INFORMASI RT, TARIF IURAN & AKUN KETUA RT ═══ */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                    {/* Informasi Wilayah & Sekretariat */}
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                                Profil Wilayah
                            </span>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950 mt-0.5">
                                Informasi RT
                            </h2>
                        </div>

                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Kode RT</p>
                                <p className="font-mono font-bold text-emerald-950 text-sm mt-1">{rt.kode_rt || '-'}</p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Nama RT</p>
                                <p className="font-bold text-emerald-950 text-sm mt-1">{rt.nama_rt || '-'}</p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Nama RW</p>
                                <p className="font-bold text-emerald-950 text-sm mt-1">{rt.nama_rw || '-'}</p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">No. HP Sekretariat</p>
                                <p className="font-mono font-bold text-emerald-950 text-sm mt-1 tabular-nums">{rt.no_hp || '-'}</p>
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Alamat Sekretariat</p>
                                <p className="font-semibold text-emerald-950 text-sm mt-1 leading-relaxed">
                                    {rt.alamat_sekretariat || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Akun Ketua RT & Tarif Iuran */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                                    Akses Login
                                </span>
                                <h2 className="text-base md:text-lg font-extrabold text-emerald-950 mt-0.5">
                                    Akun Ketua RT
                                </h2>
                            </div>

                            <div className="p-6 space-y-4">
                                <div>
                                    <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Nama Ketua</p>
                                    <p className="font-bold text-emerald-950 text-sm mt-1">{rt.nama_ketua || '-'}</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">No. HP (Login)</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <p className="font-mono font-bold text-emerald-950 text-sm tabular-nums">
                                                {rt.no_hp_ketua || '-'}
                                            </p>
                                            {rt.no_hp_ketua && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(rt.no_hp_ketua, 'No. HP Ketua')}
                                                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-950 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full cursor-pointer"
                                                >
                                                    Salin
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider">Email Ketua</p>
                                        <div className="flex items-center gap-2 mt-1 min-w-0">
                                            <p className="font-semibold text-emerald-950 text-sm truncate">
                                                {rt.email_ketua || '-'}
                                            </p>
                                            {rt.email_ketua && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(rt.email_ketua, 'Email Ketua')}
                                                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-950 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full cursor-pointer shrink-0"
                                                >
                                                    Salin
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tarif Iuran Sampah */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                                    Ketentuan Bulanan
                                </span>
                                <h2 className="text-base md:text-lg font-extrabold text-emerald-950 mt-0.5">
                                    Tarif Iuran Sampah
                                </h2>
                            </div>

                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                                    <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                                        Iuran KK Biasa
                                    </p>
                                    <p className="text-xl font-black text-emerald-950 mt-1 tabular-nums">
                                        {rupiah(rt.iuran_kk)}
                                    </p>
                                </div>

                                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                                    <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                                        Iuran Rumah Kos
                                    </p>
                                    <p className="text-xl font-black text-emerald-950 mt-1 tabular-nums">
                                        {rupiah(rt.iuran_kos)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ DAFTAR PENGURUS RT (JIKA TERSEDIA) ═══ */}
                {pengurusList.length > 0 && (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35 flex items-center justify-between">
                            <div>
                                <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                    Daftar Pengurus RT
                                </h2>
                                <p className="text-xs text-emerald-950/60 mt-0.5">
                                    {pengurusList.length} pengurus terdaftar di {rt.nama_rt}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left min-w-[520px]">
                                <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                    <tr>
                                        <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">Nama</th>
                                        <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">Jabatan / Role</th>
                                        <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">No. HP</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-950/10">
                                    {pengurusList.map((p, idx) => (
                                        <tr key={p.id || idx} className="hover:bg-emerald-50/40 transition-colors">
                                            <td className="px-6 py-3.5 font-bold text-emerald-950">{p.nama || p.name || '-'}</td>
                                            <td className="px-6 py-3.5">
                                                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                                                    {p.jabatan || p.role || 'Pengurus'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 font-mono text-xs font-bold text-emerald-950/80 tabular-nums">
                                                {p.no_hp || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ═══ RIWAYAT SETORAN TERBARU RT (JIKA TERSEDIA) ═══ */}
                {riwayatSetoran.length > 0 && (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35">
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                Riwayat Setoran {rt.nama_rt}
                            </h2>
                            <p className="text-xs text-emerald-950/60 mt-0.5">
                                Hingga 12 setoran bulanan terakhir
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table role="table" className="opbm-tabel-kartu w-full text-sm text-left min-w-[540px]">
                                <thead role="rowgroup" className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                    <tr role="row">
                                        <th role="columnheader" className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">Periode</th>
                                        <th role="columnheader" className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider">Waktu Setor (WIB)</th>
                                        <th role="columnheader" className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-right">Diajukan</th>
                                        <th role="columnheader" className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-right">Diterima</th>
                                        <th role="columnheader" className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody role="rowgroup" className="divide-y divide-emerald-950/10">
                                    {riwayatSetoran.map((s) => (
                                        <tr role="row" key={s.id} className="hover:bg-emerald-50/40 transition-colors">
                                            <td role="cell" data-kolom="Periode" className="px-6 py-3.5 font-bold text-emerald-950"><Link href={'/admin/setoran/' + s.id} className="hover:underline">{s.bulan_label}</Link></td>
                                            <td role="cell" data-kolom="Waktu Setor (WIB)" className="px-6 py-3.5 font-mono text-xs text-emerald-950/70">{s.tgl_setor || '-'}</td>
                                            <td role="cell" data-kolom="Diajukan" className="px-6 py-3.5 text-right font-extrabold font-mono text-emerald-700 tabular-nums">
                                                {rupiahSetoran(s.total_disetor)}
                                            </td>
                                            <td role="cell" data-kolom="Diterima" className="px-6 py-3.5 text-right font-extrabold font-mono text-emerald-700 tabular-nums">{rupiahSetoran(s.nominal_diterima)}</td>
                                            <td role="cell" data-kolom="Status" className="px-6 py-3.5 text-center">
                                                <StatusSetoran status={s.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ═══ DAFTAR KK TERDAFTAR DI RT (JIKA TERSEDIA) ═══ */}
                {keluargaList.length > 0 && (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/35">
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950">
                                Keluarga / Kos Terdaftar ({keluargaList.length})
                            </h2>
                            <p className="text-xs text-emerald-950/60 mt-0.5">
                                Ringkasan kepala keluarga di {rt.nama_rt}
                            </p>
                        </div>

                        <div className="divide-y divide-emerald-950/10">
                            {keluargaList.map((k, idx) => (
                                <div key={k.id || idx} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-emerald-50/40 transition-colors">
                                    <div className="min-w-0">
                                        <p className="font-bold text-emerald-950 text-sm truncate">{k.nama_kk || '-'}</p>
                                        <p className="text-xs text-emerald-950/60 font-mono mt-0.5">
                                            NIK: {k.nik_kk || '-'} • {k.tipe_keluarga === 'RUMAH_KOS' ? 'Rumah Kos' : 'KK Biasa'}
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                                        {k.jumlah_jiwa ? `${k.jumlah_jiwa} Jiwa` : 'Terdaftar'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>

            {/* ═══ MODAL RESET PASSWORD (HIJAU & PUTIH) ═══ */}
            {showReset && (
                <div className="opbm-dialog fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-emerald-950/10 text-emerald-950">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-4 font-black text-base">
                            PW
                        </div>
                        <h3 className="text-lg font-black text-emerald-950 text-center mb-1.5">
                            Reset Password Ketua RT
                        </h3>
                        <p className="text-xs text-emerald-950/65 text-center mb-5">
                            Masukkan password baru untuk <strong className="text-emerald-950">{rt.nama_ketua}</strong> ({rt.nama_rt}).
                        </p>

                        <form onSubmit={submitReset}>
                            <label className="block text-[11px] font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                Password Baru
                            </label>
                            <input
                                type="text"
                                value={data.password_baru}
                                onChange={(e) => setData('password_baru', e.target.value)}
                                placeholder="Minimal 8 karakter"
                                minLength={8}
                                className="w-full px-4 py-3 text-sm font-bold text-emerald-950 bg-emerald-50/40 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:bg-white outline-none mb-2 transition-colors"
                                required
                            />
                            {errors.password_baru && (
                                <p className="text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl mb-2">
                                    {errors.password_baru}
                                </p>
                            )}

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={() => {
                                        setShowReset(false);
                                        reset();
                                    }}
                                    className="flex-1 px-4 py-2.5 border border-emerald-950/15 rounded-full text-xs md:text-sm font-bold text-emerald-950 hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-full text-xs md:text-sm font-bold shadow-md transition-colors cursor-pointer"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

AdminRtShow.layout = (page) => <AppLayout title="Detail RT">{page}</AppLayout>;
