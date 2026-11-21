import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

export default function PengurusShow({ pengurus = {} }) {
    const safePengurus = pengurus || {};
    const kependudukan = safePengurus.kependudukan || null;
    const isAktif = safePengurus.status === 'AKTIF';

    const getJabatanLabel = (role) => {
        switch (role) {
            case 'bendahara':
                return 'Bendahara RT';
            case 'sekretaris':
                return 'Sekretaris RT';
            case 'petugas_cash':
                return 'Penagih Cash';
            case 'admin':
                return 'Ketua RT';
            default:
                return role || '-';
        }
    };

    const getFotoUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/storage/')) return url;
        if (url.startsWith('storage/')) return `/${url}`;
        return `/storage/${url}`;
    };

    return (
        <>
            <Head title={`Detail ${safePengurus.nama || 'Pengurus'}`} />
            <div className="space-y-6 max-w-4xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                <div>
                    <Link
                        href="/bendahara/pengurus"
                        className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-xs transition-colors"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>

                {/* ═══ HEADER PROFIL PENGURUS ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
                        {safePengurus.foto_profil ? (
                            <img
                                src={getFotoUrl(safePengurus.foto_profil)}
                                alt={safePengurus.nama || 'Foto Profil'}
                                className="w-24 h-24 rounded-3xl object-cover shadow-lg border-2 border-white/25 shrink-0"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-3xl bg-white/15 border border-white/20 flex items-center justify-center shadow-lg text-4xl font-black text-emerald-300 shrink-0">
                                {String(safePengurus.nama || '?').charAt(0).toUpperCase()}
                            </div>
                        )}

                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="bg-emerald-600 text-white text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                                    {getJabatanLabel(safePengurus.role)}
                                </span>
                                {isAktif ? (
                                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-3 py-1 rounded-full font-bold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                        Aktif
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-900 border border-rose-200 text-xs px-3 py-1 rounded-full font-bold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                                        Nonaktif
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white truncate">
                                {safePengurus.nama || '-'}
                            </h1>
                            <p className="text-emerald-200 text-xs md:text-sm font-mono mt-1 tabular-nums">
                                Kode Akun: {safePengurus.kode_akun || '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ═══ INFO KONTAK & KEPENDUDUKAN ═══ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                            <h2 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                                Kontak &amp; Akun
                            </h2>
                        </div>
                        <div className="p-6 space-y-4 text-sm">
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    No HP (Login)
                                </p>
                                <p className="font-mono text-base font-extrabold text-emerald-950 tabular-nums">
                                    {safePengurus.no_hp || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    Alamat Email
                                </p>
                                <p className="font-bold text-emerald-950">
                                    {safePengurus.email || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    Terdaftar Sejak
                                </p>
                                <p className="font-semibold text-emerald-950/85 tabular-nums">
                                    {safePengurus.created_at || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                            <h2 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                                Data Kependudukan
                            </h2>
                        </div>

                        <div className="p-6">
                            {kependudukan ? (
                                <div className="space-y-4 text-sm">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                                NIK
                                            </p>
                                            <p className="font-mono font-extrabold text-emerald-950 tabular-nums">
                                                {kependudukan.nik || '-'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                                Tgl Lahir
                                            </p>
                                            <p className="font-bold text-emerald-950 tabular-nums">
                                                {kependudukan.tgl_lahir || '-'}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                            Status dalam Keluarga
                                        </p>
                                        <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
                                            {String(kependudukan.hubungan || '-').replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-emerald-50/50 border border-emerald-950/10 p-4 rounded-2xl text-center">
                                    <p className="text-emerald-950 text-sm font-bold">
                                        Data kependudukan belum ditautkan.
                                    </p>
                                    <p className="text-emerald-950/65 text-xs mt-1">
                                        Pengurus ini didaftarkan langsung sebagai akun login dan belum terhubung ke data KK tertentu.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ═══ INFORMASI KELUARGA & ALAMAT ═══ */}
                {kependudukan && (
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                            <h2 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                                Informasi Keluarga &amp; Alamat
                            </h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    Nama Kepala Keluarga
                                </p>
                                <p className="font-bold text-emerald-950">
                                    {kependudukan.nama_kk || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    NIK KK
                                </p>
                                <p className="font-mono font-bold text-emerald-950 tabular-nums">
                                    {kependudukan.nik_kk || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    Wilayah
                                </p>
                                <p className="font-bold text-emerald-950">
                                    {kependudukan.rt || '-'}
                                </p>
                            </div>
                            <div className="md:col-span-3 pt-4 border-t border-emerald-950/10">
                                <p className="text-[11px] text-emerald-950/55 font-bold uppercase tracking-wider mb-1">
                                    Alamat Lengkap
                                </p>
                                <p className="font-semibold text-emerald-950">
                                    {kependudukan.alamat || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

PengurusShow.layout = (page) => <AppLayout title="Detail Pengurus">{page}</AppLayout>;