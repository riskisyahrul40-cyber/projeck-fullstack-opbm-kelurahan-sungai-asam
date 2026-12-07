import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function Login({ pengaturan }) {
    // LOGIKA ASLI DARI KODE KAMU (TIDAK DIUBAH)
    const { data, setData, post, processing, errors } = useForm({
        identifier: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    // Ganti path foto ini dengan foto Anda di folder public/images/login-bg.jpg atau public/images/hero-bg.jpg
    const defaultLoginPhoto = pengaturan?.hero_bg || '/images/login-bg.jpg';
    const secondaryPhoto = '/images/hero-bg.jpg';
    const fallbackPhoto =
        'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=2070&q=85';

    const [bgImgSrc, setBgImgSrc] = useState(defaultLoginPhoto);

    const handleImageError = () => {
        if (bgImgSrc === defaultLoginPhoto) {
            setBgImgSrc(secondaryPhoto);
        } else if (bgImgSrc !== fallbackPhoto) {
            setBgImgSrc(fallbackPhoto);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    return (
        <>
            <Head title="Login — OPBM" />

            <div className="min-h-screen bg-emerald-50/60 text-emerald-950 flex items-center justify-center p-4 md:p-8 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
                
                {/* ═══ CARD CONTAINER (Split Screen) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 28, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-950/10 border border-emerald-950/10 overflow-hidden flex flex-col lg:min-h-[700px] lg:flex-row"
                >
                    
                    {/* ═══ HEADER FOTO MOBILE (Tampil di Layar Kecil) ═══ */}
                    <div className="lg:hidden relative h-52 bg-emerald-950 overflow-hidden flex flex-col justify-between p-6">
                        <motion.img
                            initial={{ scale: 1.12, opacity: 0.5 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 1.4, ease: appleEase }}
                            src={bgImgSrc}
                            onError={handleImageError}
                            alt="Lingkungan Bersih OPBM"
                            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/75 via-emerald-950/55 to-emerald-950/95 pointer-events-none" />

                        <div className="relative z-10 flex items-center justify-between">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2.5 bg-white/15 backdrop-blur-xl border border-white/25 px-3.5 py-1.5 rounded-full text-white text-xs font-bold"
                            >
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                OPBM
                            </Link>
                            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                                Kota Jambi
                            </span>
                        </div>

                        <div className="relative z-10">
                            <p className="text-xl font-extrabold text-white tracking-tight leading-snug">
                                Sampah Dijemput, <span className="text-emerald-300">Kota Lebih Bersih.</span>
                            </p>
                        </div>
                    </div>

                    {/* ═══ KIRI: VISUAL FOTO & BRANDING DESKTOP (3 Warna: Putih, Hijau Cerah, Hijau Gelap) ═══ */}
                    <div className="hidden lg:flex lg:w-1/2 relative bg-emerald-950 p-12 flex-col justify-between overflow-hidden">
                        {/* Background Foto Full-Bleed dengan Animasi Zoom-Out Apple */}
                        <motion.div
                            initial={{ scale: 1.14, opacity: 0.45 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 1.5, ease: appleEase }}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                        >
                            <img
                                src={bgImgSrc}
                                onError={handleImageError}
                                alt="Lingkungan Bersih OPBM"
                                className="w-full h-full object-cover object-center"
                            />
                        </motion.div>

                        {/* Overlay Gradient Hijau Gelap agar teks putih tajam terbaca */}
                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/55 to-emerald-950/95 pointer-events-none" />

                        {/* Logo & Judul */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.15, ease: appleEase }}
                            className="relative z-10"
                        >
                            <Link
                                href="/"
                                className="inline-flex w-14 h-14 bg-white/15 backdrop-blur-xl text-white rounded-2xl border border-white/25 items-center justify-center mb-8 shadow-lg hover:bg-emerald-600 hover:border-emerald-400 transition-all duration-300"
                            >
                                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </Link>

                            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-[1.1] tracking-[-0.03em]">
                                Sampah Dijemput,
                                <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Kota Lebih Bersih.
                                </span>
                            </h1>
                            <p className="text-white/85 mt-5 max-w-md font-normal text-base md:text-lg leading-relaxed">
                                Sistem Operator Pengumpul Sampah Berbasis Masyarakat (OPBM) untuk tata kelola persampahan yang lebih baik.
                            </p>
                        </motion.div>

                        {/* Kartu Glassmorphism Melayang */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.85, delay: 0.3, ease: appleEase }}
                            className="relative z-10 my-10"
                        >
                            <motion.div
                                whileHover={{ rotate: 0, y: -4 }}
                                transition={{ duration: 0.4, ease: appleEase }}
                                className="w-full max-w-sm mx-auto bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 shadow-2xl transform rotate-2"
                            >
                                <div className="flex items-center gap-4 mb-5 border-b border-white/15 pb-4">
                                    <div className="w-12 h-12 bg-white text-emerald-600 rounded-2xl flex items-center justify-center shadow-xs">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-widest">
                                            Armada Bentor
                                        </p>
                                        <p className="text-white font-bold text-lg tracking-tight">
                                            Jemput Sampah
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                                        <div className="h-full w-3/4 bg-emerald-400 rounded-full" />
                                    </div>
                                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                                        <div className="h-full w-1/2 bg-white rounded-full" />
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Footer Kiri */}
                        <div className="relative z-10 flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <p className="text-emerald-300 text-xs font-bold tracking-[0.2em] uppercase">
                                Program Pemerintah Kota Jambi
                            </p>
                        </div>
                    </div>

                    {/* ═══ KANAN: FORM LOGIN (Logika Asli) ═══ */}
                    <div className="w-full lg:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">
                        
                        {/* Header Form */}
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.12, ease: appleEase }}
                            className="text-center mb-9"
                        >
                            <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Masuk ke OPBM
                            </h2>
                            <p className="text-emerald-950/70 mt-2 text-sm md:text-base font-normal">
                                Selamat datang kembali! Silakan masukkan kredensial Anda.
                            </p>
                        </motion.div>

                        <motion.form
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.22, ease: appleEase }}
                            onSubmit={submit}
                            className="space-y-5"
                        >
                            
                            {/* Input NIK / No HP / Email (Identifier) */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                    NIK / No HP / Email
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <svg className="w-5 h-5 text-emerald-950/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    <input
                                        type="text"
                                        value={data.identifier}
                                        onChange={(e) => setData('identifier', e.target.value)}
                                        placeholder="Masukkan NIK 16 digit, No HP, atau Email"
                                        className="w-full pl-11 pr-4 py-3.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium text-sm md:text-base"
                                        autoFocus
                                    />
                                </div>
                                {errors.identifier && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {errors.identifier}
                                    </p>
                                )}
                            </div>

                            {/* Input Password */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <svg className="w-5 h-5 text-emerald-950/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Masukkan password"
                                        className="w-full pl-11 pr-12 py-3.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium text-sm md:text-base"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-950/45 hover:text-emerald-600 transition-colors cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Remember Me & Lupa Password */}
                            <div className="flex items-center justify-between pt-1">
                                <label className="flex items-center gap-2.5 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="w-4 h-4 rounded border-emerald-950/25 text-emerald-600 focus:ring-emerald-600"
                                    />
                                    <span className="text-sm font-medium text-emerald-950/75 group-hover:text-emerald-950 transition-colors">
                                        Ingat saya
                                    </span>
                                </label>
                                
                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/70 px-3.5 py-1.5 rounded-full"
                                >
                                    Lupa password?
                                </Link>
                            </div>

                            {/* Button Submit */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-full shadow-lg shadow-emerald-950/15 transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {processing ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <span>Memproses...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Masuk</span>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </motion.form>

                        {/* Divider */}
                        <div className="flex items-center gap-4 mt-8 mb-6">
                            <div className="flex-1 h-px bg-emerald-950/10" />
                            <span className="text-[11px] font-bold text-emerald-950/45 uppercase tracking-widest">
                                Atau
                            </span>
                            <div className="flex-1 h-px bg-emerald-950/10" />
                        </div>

                        {/* Register Link */}
                        <p className="text-center text-sm font-medium text-emerald-950/70">
                            Belum punya akun?{' '}
                            <Link href="/register" className="font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                                Daftar di sini
                            </Link>
                        </p>

                        {/* Footer Info */}
                        <div className="mt-9 text-center">
                            <div className="text-xs text-emerald-950/75 font-medium bg-emerald-50/70 py-3.5 px-4 rounded-2xl border border-emerald-950/10 leading-relaxed">
                                <span className="font-bold text-emerald-950 block mb-0.5">Info Login:</span>
                                Warga: gunakan NIK, No HP, atau Email yang sudah didaftarkan RT
                                <br />
                                Admin/Bendahara: gunakan No HP atau Email
                            </div>

                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 mt-6 text-xs font-bold text-emerald-950/65 hover:text-emerald-600 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                <span>Kembali ke Beranda</span>
                            </Link>
                        </div>

                    </div>
                </motion.div>
            </div>
        </>
    );
}