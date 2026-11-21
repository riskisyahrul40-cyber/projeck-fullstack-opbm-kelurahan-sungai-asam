import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function BendaharaProfilIndex({ user = {} }) {
    const { flash } = usePage().props;
    const safeUser = user || {};

    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const profilForm = useForm({
        nama: safeUser.nama || '',
        email: safeUser.email || '',
        no_hp: safeUser.no_hp || '',
    });

    const passForm = useForm({
        password_lama: '',
        password_baru: '',
        password_baru_confirmation: '',
    });

    const fotoForm = useForm({ foto: null });

    const getFotoUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/storage/')) return url;
        if (url.startsWith('storage/')) return `/${url}`;
        return `/storage/${url}`;
    };

    const uploadFoto = (file) => {
        if (!file) return;
        fotoForm.clearErrors();
        fotoForm.setData('foto', file);
        fotoForm.post('/bendahara/profil/foto', {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    // Drag & Drop Foto
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith('image/')) {
            uploadFoto(file);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target?.files?.[0];
        if (file) {
            uploadFoto(file);
        }
    };

    const submitProfil = (e) => {
        e.preventDefault();
        profilForm.put('/bendahara/profil/update', { preserveScroll: true });
    };

    const submitPass = (e) => {
        e.preventDefault();
        passForm.put('/bendahara/profil/password', {
            preserveScroll: true,
            onSuccess: () => passForm.reset(),
        });
    };

    const getPasswordStrength = (pass) => {
        if (!pass) {
            return {
                label: '',
                barColor: 'bg-emerald-100',
                textColor: 'text-emerald-950/60',
                width: 'w-0',
            };
        }
        let strength = 0;
        if (pass.length >= 8) strength++;
        if (/[A-Z]/.test(pass)) strength++;
        if (/[0-9]/.test(pass)) strength++;
        if (/[^a-zA-Z0-9]/.test(pass)) strength++;

        switch (strength) {
            case 1:
                return {
                    label: 'Lemah',
                    barColor: 'bg-rose-800',
                    textColor: 'text-rose-900',
                    width: 'w-1/3',
                };
            case 2:
                return {
                    label: 'Sedang',
                    barColor: 'bg-emerald-500',
                    textColor: 'text-emerald-700',
                    width: 'w-2/3',
                };
            case 3:
            case 4:
                return {
                    label: 'Kuat',
                    barColor: 'bg-emerald-700',
                    textColor: 'text-emerald-700',
                    width: 'w-full',
                };
            default:
                return {
                    label: 'Sangat Lemah',
                    barColor: 'bg-rose-800',
                    textColor: 'text-rose-900',
                    width: 'w-1/4',
                };
        }
    };

    const passStrength = getPasswordStrength(passForm.data.password_baru);

    return (
        <>
            <Head title="Profil Bendahara" />
            <div className="space-y-6 max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HERO HEADER ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-1.5">
                        <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            Akun &amp; Keamanan Bendahara
                        </span>
                        <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                            Pengaturan <span className="text-emerald-300">Profil</span>
                        </h1>
                        <p className="text-sm text-white/80 font-medium">
                            Kelola informasi akun, foto profil, dan kata sandi Anda.
                        </p>
                    </div>
                </div>

                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-950 font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* ═══ KIRI: KARTU PROFIL ═══ */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 p-6 flex flex-col items-center text-center relative overflow-hidden">
                            <div className="absolute top-0 inset-x-0 h-28 bg-emerald-950" />

                            <div
                                className={`relative mt-11 mb-4 group cursor-pointer transition-transform ${
                                    isDragging ? 'scale-105' : ''
                                }`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div
                                    className={`w-28 h-28 rounded-full border-4 ${
                                        isDragging
                                            ? 'border-emerald-400 border-dashed bg-emerald-50'
                                            : 'border-white bg-emerald-50'
                                    } shadow-lg overflow-hidden relative z-10 flex items-center justify-center`}
                                >
                                    {safeUser.foto_profil ? (
                                        <img
                                            src={getFotoUrl(safeUser.foto_profil)}
                                            alt={safeUser.nama || 'Foto Profil'}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-3xl font-black text-emerald-700">
                                            {String(safeUser.nama || '?').charAt(0).toUpperCase()}
                                        </span>
                                    )}

                                    <div className="absolute inset-0 bg-emerald-950/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-white text-xs font-extrabold uppercase tracking-wider">
                                            {fotoForm.processing ? 'Mengunggah...' : 'Ganti Foto'}
                                        </span>
                                    </div>
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>

                            {fotoForm.errors.foto && (
                                <p className="text-xs text-rose-900 font-bold mb-2">
                                    {fotoForm.errors.foto}
                                </p>
                            )}

                            <h2 className="text-lg md:text-xl font-black text-emerald-950">
                                {safeUser.nama || '-'}
                            </h2>
                            <p className="text-xs md:text-sm font-mono text-emerald-950/65 mt-0.5 mb-3 tabular-nums">
                                {safeUser.no_hp || '-'}
                            </p>

                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
                                {safeUser.jabatan || 'Bendahara'}
                            </span>

                            <div className="w-full mt-6 pt-5 border-t border-emerald-950/10 flex justify-between text-center">
                                <div className="flex-1">
                                    <p className="text-[10px] text-emerald-950/50 font-bold uppercase tracking-wider">
                                        Status Akun
                                    </p>
                                    <p className="text-xs md:text-sm font-extrabold text-emerald-700 mt-0.5">
                                        Aktif
                                    </p>
                                </div>
                                <div className="w-px bg-emerald-950/10 mx-2" />
                                <div className="flex-1">
                                    <p className="text-[10px] text-emerald-950/50 font-bold uppercase tracking-wider">
                                        Role
                                    </p>
                                    <p className="text-xs md:text-sm font-extrabold text-emerald-950 mt-0.5">
                                        Bendahara
                                    </p>
                                </div>
                            </div>

                            <p className="text-[11px] text-emerald-950/55 mt-4 font-medium">
                                Klik atau tarik &amp; lepas gambar untuk mengubah foto profil.
                            </p>
                        </div>
                    </div>

                    {/* ═══ KANAN: FORM PROFIL & PASSWORD ═══ */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Edit Data Diri */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                                <h3 className="font-extrabold text-emerald-950 text-base">
                                    Informasi Pribadi
                                </h3>
                                <p className="text-xs text-emerald-950/60 mt-0.5">
                                    Pastikan data kontak Anda selalu diperbarui.
                                </p>
                            </div>

                            <form onSubmit={submitProfil} className="p-6 md:p-8 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                            Nama Lengkap *
                                        </label>
                                        <input
                                            type="text"
                                            value={profilForm.data.nama}
                                            onChange={(e) => profilForm.setData('nama', e.target.value)}
                                            className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-bold text-emerald-950"
                                            required
                                        />
                                        {profilForm.errors.nama && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {profilForm.errors.nama}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                            Alamat Email
                                        </label>
                                        <input
                                            type="email"
                                            value={profilForm.data.email}
                                            onChange={(e) => profilForm.setData('email', e.target.value)}
                                            className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-medium text-emerald-950"
                                            placeholder="email@contoh.com"
                                        />
                                        {profilForm.errors.email && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {profilForm.errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                            Nomor Handphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={profilForm.data.no_hp}
                                            onChange={(e) => profilForm.setData('no_hp', e.target.value)}
                                            className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-mono font-bold text-emerald-950 tabular-nums"
                                            required
                                        />
                                        {profilForm.errors.no_hp && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {profilForm.errors.no_hp}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={profilForm.processing}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        {profilForm.processing ? 'Menyimpan...' : 'Simpan Data Diri'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Keamanan Password */}
                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40">
                                <h3 className="font-extrabold text-emerald-950 text-base">
                                    Keamanan Akun
                                </h3>
                                <p className="text-xs text-emerald-950/60 mt-0.5">
                                    Ubah kata sandi Anda secara berkala untuk menjaga keamanan akun.
                                </p>
                            </div>

                            <form onSubmit={submitPass} className="p-6 md:p-8 space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                        Password Saat Ini *
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPass ? 'text' : 'password'}
                                            value={passForm.data.password_lama}
                                            onChange={(e) =>
                                                passForm.setData('password_lama', e.target.value)
                                            }
                                            className="w-full px-4 py-3 pr-20 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-medium text-emerald-950"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass(!showPass)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-950/65 hover:text-emerald-950 bg-white border border-emerald-950/10 px-2.5 py-1 rounded-full cursor-pointer"
                                        >
                                            {showPass ? 'Sembunyi' : 'Lihat'}
                                        </button>
                                    </div>
                                    {passForm.errors.password_lama && (
                                        <p className="text-xs text-rose-900 font-bold mt-1.5">
                                            {passForm.errors.password_lama}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                            Password Baru *
                                        </label>
                                        <input
                                            type="password"
                                            value={passForm.data.password_baru}
                                            onChange={(e) =>
                                                passForm.setData('password_baru', e.target.value)
                                            }
                                            className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-medium text-emerald-950"
                                            required
                                        />

                                        {passForm.data.password_baru && (
                                            <div className="mt-2">
                                                <div className="flex justify-between text-[11px] font-bold mb-1">
                                                    <span className="text-emerald-950/60">
                                                        Kekuatan Password
                                                    </span>
                                                    <span className={passStrength.textColor}>
                                                        {passStrength.label}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full bg-emerald-50 border border-emerald-950/10 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full ${passStrength.barColor} ${passStrength.width} transition-all duration-300`}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        {passForm.errors.password_baru && (
                                            <p className="text-xs text-rose-900 font-bold mt-1.5">
                                                {passForm.errors.password_baru}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                            Ulangi Password Baru *
                                        </label>
                                        <input
                                            type="password"
                                            value={passForm.data.password_baru_confirmation}
                                            onChange={(e) =>
                                                passForm.setData(
                                                    'password_baru_confirmation',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-950/15 rounded-2xl focus:bg-white focus:border-emerald-600 outline-none transition-colors text-sm font-medium text-emerald-950"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={passForm.processing}
                                        className="bg-emerald-950 hover:bg-emerald-900 text-white px-7 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        {passForm.processing ? 'Memproses...' : 'Perbarui Password'}
                                    </button>
                                </div>
                            </form>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}

BendaharaProfilIndex.layout = (page) => <AppLayout title="Profil Bendahara">{page}</AppLayout>;