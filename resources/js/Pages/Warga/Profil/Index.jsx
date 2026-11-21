import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfilIndex({ user, anggota, keluarga }) {
    const { flash } = usePage().props;
    const fileInputRef = useRef(null);
    const [previewFoto, setPreviewFoto] = useState(null);
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    // Form Data Diri
    const formProfil = useForm({
        nama: user.nama || anggota?.nama || '',
        email: user.email || '',
        no_hp: user.no_hp || '',
    });

    // Form Foto Profil
    const formFoto = useForm({ foto: null });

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

    const batalFoto = () => {
        setPreviewFoto(null);
        formFoto.setData('foto', null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submitProfil = (e) => {
        e.preventDefault();
        formProfil.put('/warga/profil/update');
    };

    const submitFoto = (e) => {
        e.preventDefault();
        formFoto.post('/warga/profil/foto', {
            preserveScroll: true,
            onSuccess: () => {
                setPreviewFoto(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        formPassword.put('/warga/profil/password', {
            onSuccess: () => formPassword.reset(),
        });
    };

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.7, ease: appleEase },
        },
    };

    return (
        <>
            <Head title="Profil Saya" />

            <div className="space-y-8 max-w-7xl mx-auto pb-14 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">

                {/* ═══ FLASH MESSAGE ═══ */}
                <AnimatePresence>
                    {flash?.success && (
                        <motion.div
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.4, ease: appleEase }}
                            className="bg-emerald-50 border border-emerald-600/30 text-emerald-950 px-5 py-4 rounded-2xl shadow-xs flex items-center gap-3.5"
                        >
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">Berhasil</p>
                                <p className="text-sm font-semibold mt-0.5 text-emerald-950">{flash.success}</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ═══ BANNER KONFIRMASI UPLOAD FOTO ═══ */}
                <AnimatePresence>
                    {previewFoto && (
                        <motion.div
                            initial={{ opacity: 0, y: -14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -14 }}
                            transition={{ duration: 0.4, ease: appleEase }}
                            className="bg-emerald-950 text-white p-5 md:px-7 rounded-2xl shadow-xl shadow-emerald-950/15 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="flex items-start gap-3.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse mt-1.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                                        Pratinjau Foto Baru
                                    </p>
                                    <p className="text-sm font-normal text-white/85 mt-0.5">
                                        Simpan perubahan untuk menerapkan foto profil baru Anda.
                                    </p>
                                    {formFoto.errors?.foto && (
                                        <p className="text-xs text-emerald-300 font-semibold mt-1">
                                            {formFoto.errors.foto}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={batalFoto}
                                    disabled={formFoto.processing}
                                    className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={submitFoto}
                                    disabled={formFoto.processing}
                                    className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {formFoto.processing ? 'Mengunggah...' : 'Simpan Foto'}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ═══ HERO HEADER (HIJAU GELAP APPLE SHOWCASE) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 border border-white/10 p-7 md:p-10 lg:p-12 text-white"
                >
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/25 rounded-full blur-[100px] pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-600/20 rounded-full blur-[90px] pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{
                            backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)',
                            backgroundSize: '28px 28px',
                        }}
                    />

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                            {/* Avatar */}
                            <div className="relative shrink-0">
                                <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl ring-4 ring-white/15 shadow-xl overflow-hidden bg-white/10 backdrop-blur-xl flex items-center justify-center text-4xl md:text-5xl text-white font-extrabold select-none">
                                    {previewFoto ? (
                                        <img src={previewFoto} alt="Preview" className="w-full h-full object-cover" />
                                    ) : user.foto_profil ? (
                                        <img src={`/storage/${user.foto_profil}`} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        (user.nama || anggota?.nama || '?').charAt(0).toUpperCase()
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFotoChange}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </div>

                            <div>
                                <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-xs font-bold text-emerald-200 uppercase tracking-widest mb-3">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Akun Warga {keluarga ? `· KK ${keluarga.nama_kk}` : ''}
                                </span>
                                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                        {user.nama || anggota?.nama}
                                    </span>
                                </h1>
                                <p className="text-white/80 text-sm font-normal mt-1.5">
                                    {user.email || 'Email belum diatur'}
                                </p>
                            </div>
                        </div>

                        {/* Tombol Ganti Foto */}
                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current.click()}
                                className="px-6 py-3 bg-white text-emerald-950 hover:bg-emerald-50 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg shadow-emerald-950/20 transition-all duration-300 cursor-pointer"
                            >
                                Ubah Foto Profil
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ IDENTITAS TERDAFTAR (READ-ONLY) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 p-6 md:p-8"
                >
                    <div className="flex items-center gap-3.5 mb-6">
                        <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                        <div>
                            <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                Data Kependudukan Terdaftar
                            </h2>
                            <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                Data ini dikelola oleh pengurus RT dan tidak dapat diubah secara mandiri.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-emerald-50/60 border border-emerald-950/10 rounded-2xl p-4 md:p-5">
                            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">NIK Warga</p>
                            <p className="text-sm md:text-base font-extrabold font-mono text-emerald-950 mt-1.5">
                                {anggota?.nik || '-'}
                            </p>
                        </div>
                        <div className="bg-emerald-50/60 border border-emerald-950/10 rounded-2xl p-4 md:p-5">
                            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">Kepala Keluarga</p>
                            <p className="text-sm md:text-base font-extrabold text-emerald-950 mt-1.5">
                                {keluarga?.nama_kk || '-'}
                            </p>
                        </div>
                        <div className="bg-emerald-50/60 border border-emerald-950/10 rounded-2xl p-4 md:p-5">
                            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">Alamat Domisili</p>
                            <p className="text-sm md:text-base font-bold text-emerald-950 mt-1.5">
                                {keluarga?.alamat || keluarga?.alamat_lengkap || '-'}
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ FORM PENGATURAN AKUN & KEAMANAN ═══ */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                    {/* KARTU DATA DIRI */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        variants={fadeUpApple}
                        className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                    >
                        <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40">
                            <div className="flex items-center gap-3.5">
                                <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                                <div>
                                    <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                        Informasi Pribadi
                                    </h2>
                                    <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                        Perbarui nama lengkap, email, dan nomor kontak aktif Anda.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={submitProfil} className="p-6 md:p-8 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={formProfil.data.nama}
                                    onChange={(e) => formProfil.setData('nama', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 text-sm md:text-base font-medium text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                    required
                                />
                                {formProfil.errors.nama && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {formProfil.errors.nama}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Alamat Email
                                </label>
                                <input
                                    type="email"
                                    value={formProfil.data.email}
                                    onChange={(e) => formProfil.setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 text-sm md:text-base font-medium text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                />
                                {formProfil.errors.email && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {formProfil.errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Nomor Handphone
                                </label>
                                <input
                                    type="text"
                                    value={formProfil.data.no_hp}
                                    onChange={(e) => formProfil.setData('no_hp', e.target.value)}
                                    placeholder="08xxxxxxxxxx"
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 text-sm md:text-base font-medium font-mono text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                />
                                {formProfil.errors.no_hp && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {formProfil.errors.no_hp}
                                    </p>
                                )}
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={formProfil.processing}
                                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md shadow-emerald-950/15 transition-all duration-300 cursor-pointer disabled:opacity-50"
                                >
                                    {formProfil.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </motion.div>

                    {/* KARTU KEAMANAN (PASSWORD) */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        variants={fadeUpApple}
                        className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                    >
                        <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40">
                            <div className="flex items-center gap-3.5">
                                <span className="w-1.5 h-10 bg-emerald-950 rounded-full shrink-0" />
                                <div>
                                    <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                        Keamanan Akun
                                    </h2>
                                    <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                        Ubah kata sandi Anda secara berkala untuk menjaga keamanan akun.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={submitPassword} className="p-6 md:p-8 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Password Saat Ini
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPasswords.current ? 'text' : 'password'}
                                        value={formPassword.data.current_password}
                                        onChange={(e) => formPassword.setData('current_password', e.target.value)}
                                        className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 pr-11 text-sm md:text-base font-medium text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                        required
                                        placeholder="Masukkan password lama"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords((p) => ({ ...p, current: !p.current }))}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-950/45 hover:text-emerald-600 transition-colors cursor-pointer"
                                    >
                                        <EyeIcon open={showPasswords.current} />
                                    </button>
                                </div>
                                {formPassword.errors.current_password && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {formPassword.errors.current_password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Password Baru
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPasswords.new ? 'text' : 'password'}
                                        value={formPassword.data.password}
                                        onChange={(e) => formPassword.setData('password', e.target.value)}
                                        className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 pr-11 text-sm md:text-base font-medium text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                        required
                                        placeholder="Minimal 8 karakter"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords((p) => ({ ...p, new: !p.new }))}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-950/45 hover:text-emerald-600 transition-colors cursor-pointer"
                                    >
                                        <EyeIcon open={showPasswords.new} />
                                    </button>
                                </div>
                                {formPassword.errors.password && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {formPassword.errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950 mb-2 uppercase tracking-wider">
                                    Konfirmasi Password Baru
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPasswords.confirm ? 'text' : 'password'}
                                        value={formPassword.data.password_confirmation}
                                        onChange={(e) => formPassword.setData('password_confirmation', e.target.value)}
                                        className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3.5 pr-11 text-sm md:text-base font-medium text-emerald-950 placeholder:text-emerald-950/40 bg-emerald-50/50 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all"
                                        required
                                        placeholder="Ketik ulang password baru"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-950/45 hover:text-emerald-600 transition-colors cursor-pointer"
                                    >
                                        <EyeIcon open={showPasswords.confirm} />
                                    </button>
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={formPassword.processing}
                                    className="w-full sm:w-auto bg-emerald-950 hover:bg-emerald-950/90 text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md shadow-emerald-950/15 transition-all duration-300 cursor-pointer disabled:opacity-50"
                                >
                                    {formPassword.processing ? 'Memproses...' : 'Perbarui Password'}
                                </button>
                            </div>
                        </form>
                    </motion.div>

                </div>
            </div>
        </>
    );
}

function EyeIcon({ open }) {
    return open ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
    ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );
}

ProfilIndex.layout = (page) => <AppLayout title="Profil Saya">{page}</AppLayout>;