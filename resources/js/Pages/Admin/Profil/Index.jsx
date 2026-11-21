import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, useRef } from 'react';

export default function ProfilIndex({ user }) {
    const { flash, errors } = usePage().props;
    const fileInputRef = useRef(null);

    // State untuk Preview Foto
    const [previewFoto, setPreviewFoto] = useState(null);

    // Form Data Diri
    const formProfil = useForm({
        nama: user.nama || '',
        email: user.email || '',
        no_hp: user.no_hp || '',
    });

    // Form Foto Profil
    const formFoto = useForm({
        foto: null,
    });

    // Form Password
    const formPassword = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleFotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            formFoto.setData('foto', file);
            setPreviewFoto(URL.createObjectURL(file));
        }
    };

    const batalPilihFoto = () => {
        setPreviewFoto(null);
        formFoto.reset('foto');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submitProfil = (e) => {
        e.preventDefault();
        formProfil.put('/admin/profil/update', {
            preserveScroll: true,
        });
    };

    const submitFoto = (e) => {
        e.preventDefault();
        formFoto.post('/admin/profil/foto', {
            preserveScroll: true,
            onSuccess: () => {
                setPreviewFoto(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        formPassword.put('/admin/profil/password', {
            preserveScroll: true,
            onSuccess: () => formPassword.reset(),
        });
    };

    return (
        <>
            <Head title="Profil Admin" />
            <div className="max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased space-y-6">

                {/* ═══ HERO HEADER (HIJAU GELAP MEWAH) ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 p-7 md:p-10 shadow-xl shadow-emerald-950/15 border border-white/10 text-white">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                        {/* Avatar Besar */}
                        <div className="relative shrink-0">
                            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white/20 shadow-xl overflow-hidden bg-emerald-900 flex items-center justify-center text-4xl text-white font-black">
                                {previewFoto ? (
                                    <img src={previewFoto} alt="Preview" className="w-full h-full object-cover" />
                                ) : user.foto_profil ? (
                                    <img src={`/storage/${user.foto_profil}`} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    user.nama?.charAt(0).toUpperCase() || 'A'
                                )}
                            </div>

                            {/* Tombol Ganti Foto */}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-0 right-0 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full text-[11px] font-bold shadow-lg border border-white/20 transition-colors cursor-pointer"
                                title="Ganti Foto Profil"
                            >
                                Ganti Foto
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFotoChange}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>

                        <div className="text-center md:text-left flex-1 min-w-0">
                            <span className="inline-flex items-center gap-2 px-3.5 py-1 bg-white/10 border border-white/15 rounded-full text-[11px] font-bold text-emerald-200 uppercase tracking-widest mb-2.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Administrator Paguyuban
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight truncate">
                                {user.nama}
                            </h1>
                            <p className="text-white/80 font-medium text-sm mt-1 truncate">
                                {user.email}
                            </p>
                            {user.no_hp && (
                                <p className="text-emerald-200/80 font-mono text-xs mt-1">
                                    {user.no_hp}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Flash Message */}
                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-950 font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {errors?.error && (
                    <div className="bg-emerald-950 text-white border border-white/10 p-4 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                        <span>{errors.error}</span>
                    </div>
                )}

                {/* Jika ada file foto yang dipilih, tampilkan bar simpan foto */}
                {previewFoto && (
                    <div className="bg-white border border-emerald-200 p-4 md:px-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                        <div>
                            <p className="text-sm font-extrabold text-emerald-950">Foto profil baru dipilih</p>
                            <p className="text-xs text-emerald-950/65">Simpan perubahan agar foto tampil di akun Anda.</p>
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                            <button
                                type="button"
                                onClick={batalPilihFoto}
                                className="px-4 py-2 rounded-full text-xs font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-950/10 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submitFoto}
                                disabled={formFoto.processing}
                                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2 rounded-full font-bold text-xs shadow-sm transition-colors cursor-pointer"
                            >
                                {formFoto.processing ? 'Mengunggah...' : 'Simpan Foto'}
                            </button>
                        </div>
                    </div>
                )}

                {formFoto.errors?.foto && (
                    <p className="text-xs text-emerald-950 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl font-bold">
                        {formFoto.errors.foto}
                    </p>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                    {/* ═══ KARTU DATA DIRI ═══ */}
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/40">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                                Profil Akun
                            </span>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950 mt-0.5">
                                Informasi Pribadi
                            </h2>
                            <p className="text-xs text-emerald-950/65 mt-0.5">
                                Pastikan nama, email, dan nomor HP Anda selalu akurat.
                            </p>
                        </div>

                        <form onSubmit={submitProfil} className="p-6 space-y-5">
                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={formProfil.data.nama}
                                    onChange={(e) => formProfil.setData('nama', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    required
                                />
                                {formProfil.errors.nama && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formProfil.errors.nama}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Alamat Email
                                </label>
                                <input
                                    type="email"
                                    value={formProfil.data.email}
                                    onChange={(e) => formProfil.setData('email', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    required
                                />
                                {formProfil.errors.email && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formProfil.errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Nomor Handphone
                                </label>
                                <input
                                    type="text"
                                    value={formProfil.data.no_hp}
                                    onChange={(e) => formProfil.setData('no_hp', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 font-mono focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    placeholder="08xxxxxxxxxx"
                                />
                                {formProfil.errors.no_hp && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formProfil.errors.no_hp}
                                    </p>
                                )}
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={formProfil.processing}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 rounded-full font-bold text-xs md:text-sm shadow-md shadow-emerald-950/10 transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {formProfil.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* ═══ KARTU KEAMANAN (PASSWORD) ═══ */}
                    <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                        <div className="px-6 py-5 border-b border-emerald-950/10 bg-emerald-50/40">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                                Keamanan Akun
                            </span>
                            <h2 className="text-base md:text-lg font-extrabold text-emerald-950 mt-0.5">
                                Ubah Kata Sandi
                            </h2>
                            <p className="text-xs text-emerald-950/65 mt-0.5">
                                Gunakan kata sandi yang kuat dan perbarui secara berkala.
                            </p>
                        </div>

                        <form onSubmit={submitPassword} className="p-6 space-y-5">
                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Password Saat Ini
                                </label>
                                <input
                                    type="password"
                                    value={formPassword.data.current_password}
                                    onChange={(e) => formPassword.setData('current_password', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    required
                                    placeholder="••••••••"
                                />
                                {formPassword.errors.current_password && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formPassword.errors.current_password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={formPassword.data.password}
                                    onChange={(e) => formPassword.setData('password', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    required
                                    placeholder="Minimal 8 karakter"
                                />
                                {formPassword.errors.password && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formPassword.errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-emerald-950/70 mb-2 uppercase tracking-wider">
                                    Konfirmasi Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={formPassword.data.password_confirmation}
                                    onChange={(e) => formPassword.setData('password_confirmation', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold text-emerald-950 focus:border-emerald-600 focus:bg-white outline-none transition-colors bg-emerald-50/30"
                                    required
                                    placeholder="Ketik ulang password baru"
                                />
                                {formPassword.errors.password_confirmation && (
                                    <p className="text-emerald-950 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs mt-1.5 font-bold">
                                        {formPassword.errors.password_confirmation}
                                    </p>
                                )}
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={formPassword.processing}
                                    className="bg-emerald-950 hover:bg-emerald-900 text-white px-7 py-3 rounded-full font-bold text-xs md:text-sm shadow-md shadow-emerald-950/10 transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {formPassword.processing ? 'Memproses...' : 'Ubah Password'}
                                </button>
                            </div>
                        </form>
                    </div>

                </div>
            </div>
        </>
    );
}

ProfilIndex.layout = (page) => <AppLayout title="Profil Admin">{page}</AppLayout>;