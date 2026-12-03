import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Register({ pengaturan }) {
    const [nik, setNik] = useState('');
    const [cekResult, setCekResult] = useState(null);
    const [loadingCek, setLoadingCek] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Foto latar belakang (otomatis fallback ke hero-bg.jpg jika register-bg.jpg belum tersedia)
    const defaultRegisterPhoto = pengaturan?.hero_bg || '/images/register-bg.jpg';
    const secondaryPhoto = '/images/hero-bg.jpg';
    const fallbackPhoto =
        'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=2070&q=85';

    const [bgImgSrc, setBgImgSrc] = useState(defaultRegisterPhoto);

    const handleImageError = () => {
        if (bgImgSrc === defaultRegisterPhoto) {
            setBgImgSrc(secondaryPhoto);
        } else if (bgImgSrc !== fallbackPhoto) {
            setBgImgSrc(fallbackPhoto);
        }
    };

    const { data, setData, post, processing, errors } = useForm({
        nik: '',
        password: '',
        password_confirmation: '',
        no_hp: '',
        email: '',
    });

    // Auto-cek NIK saat user selesai ketik 16 digit (debounce 500ms)
    useEffect(() => {
        if (nik.length !== 16) {
            setCekResult(null);
            return;
        }

        const timer = setTimeout(() => {
            cekNik(nik);
        }, 500);

        return () => clearTimeout(timer);
    }, [nik]);

    const cekNik = async (value) => {
        setLoadingCek(true);
        setCekResult(null);

        try {
            const response = await fetch('/register/cek-nik', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                body: JSON.stringify({ nik: value }),
            });
            const result = await response.json();
            setCekResult(result);

            if (result.valid) {
                setData('nik', value);
            }
        } catch (err) {
            setCekResult({
                valid: false,
                pesan: 'Terjadi kesalahan. Coba lagi.',
                aksi: 'error',
            });
        } finally {
            setLoadingCek(false);
        }
    };

    // Logika validasi password real-time
    const passwordsMatch = data.password && data.password === data.password_confirmation;
    
    // PERBAIKAN: Hanya tampilkan error jika panjang konfirmasi >= panjang password asli, tapi tidak cocok
    const showMatchError = data.password.length > 0 && data.password_confirmation.length >= data.password.length && !passwordsMatch;

    // Syarat Kata Sandi (Sesuai Gambar)
    const isCapitalized = /^[A-Z]/.test(data.password);
    const isMinLength = data.password.length >= 8;

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    const nikValid = cekResult?.valid === true;
    const isFormInvalid = !nikValid || !data.password || !passwordsMatch || !isCapitalized || !isMinLength;

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    return (
        <>
            <Head title="Daftar Akun — OPBM" />

            <div className="min-h-screen bg-emerald-50/60 text-emerald-950 flex items-center justify-center p-4 md:p-8 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
                
                {/* ═══ CARD CONTAINER (Split Screen) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 28, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-950/10 border border-emerald-950/10 overflow-hidden flex flex-col lg:flex-row min-h-[750px]"
                >
                    
                    {/* ═══ HEADER FOTO MOBILE ═══ */}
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
                                Bergabunglah, <span className="text-emerald-300">Wujudkan Kota Bersih.</span>
                            </p>
                        </div>
                    </div>

                    {/* ═══ KIRI: VISUAL FOTO & BRANDING DESKTOP ═══ */}
                    <div className="hidden lg:flex lg:w-5/12 relative bg-emerald-950 p-12 flex-col justify-between overflow-hidden">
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

                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/55 to-emerald-950/95 pointer-events-none" />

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
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </Link>

                            <h1 className="text-4xl md:text-[2.75rem] font-extrabold text-white leading-[1.1] tracking-[-0.03em]">
                                Bergabunglah,
                                <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Wujudkan Kota Bersih.
                                </span>
                            </h1>
                            <p className="text-white/85 mt-5 max-w-md font-normal text-base md:text-lg leading-relaxed">
                                Daftarkan diri Anda dan mulai berkontribusi dalam pengelolaan sampah yang lebih baik di lingkungan RT Anda.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.85, delay: 0.3, ease: appleEase }}
                            className="relative z-10 mt-auto pt-12"
                        >
                            <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 shadow-2xl">
                                <div className="flex items-center gap-2.5 mb-3">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                                        Informasi Pendaftaran
                                    </span>
                                </div>
                                <p className="text-sm font-normal text-white/90 leading-relaxed">
                                    &ldquo;Satu Kartu Keluarga (KK) bisa memiliki lebih dari 1 akun (Suami/Istri/Anak). Tagihan Iuran ditarik per KK, bukan per individu.&rdquo;
                                </p>
                            </div>

                            <div className="flex items-center gap-2.5 mt-7">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <p className="text-emerald-300 text-xs font-bold tracking-[0.2em] uppercase">
                                    Program Pemerintah Kota Jambi
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    {/* ═══ KANAN: FORM REGISTRASI ═══ */}
                    <div className="w-full lg:w-7/12 p-8 md:p-12 lg:p-14 flex flex-col justify-center bg-white relative overflow-y-auto">
                        
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.12, ease: appleEase }}
                            className="text-center mb-8"
                        >
                            <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Daftar Akun Warga
                            </h2>
                            <p className="text-emerald-950/70 mt-2 text-sm md:text-base font-normal">
                                Langkah 1: Verifikasi Identitas Anda.
                            </p>
                        </motion.div>

                        {/* STEP 1 — Input NIK */}
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.22, ease: appleEase }}
                            className="max-w-md mx-auto w-full mb-6"
                        >
                            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                NIK (16 Digit)
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <svg className="w-5 h-5 text-emerald-950/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    value={nik}
                                    onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))}
                                    placeholder="Ketik 16 digit NIK..."
                                    maxLength={16}
                                    className={`w-full pl-11 pr-12 py-4 border rounded-2xl focus:ring-2 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-mono font-bold text-lg tracking-widest ${
                                        cekResult?.valid === true
                                            ? 'border-emerald-600 focus:border-emerald-600 focus:ring-emerald-600/15'
                                            : cekResult?.valid === false
                                            ? 'border-emerald-950 focus:border-emerald-950 focus:ring-emerald-950/15'
                                            : 'border-emerald-950/15 focus:border-emerald-600 focus:ring-emerald-600/15'
                                    }`}
                                    autoFocus
                                />
                                {loadingCek && (
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                        <svg className="w-5 h-5 animate-spin text-emerald-600" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-between items-center mt-2 px-1">
                                <p className="text-xs font-semibold text-emerald-950/50">{nik.length}/16 digit</p>
                                {nik.length === 16 && !loadingCek && (
                                    <p className={`text-xs font-bold ${nikValid ? 'text-emerald-600' : 'text-emerald-950'}`}>
                                        {nikValid ? 'Terverifikasi' : 'Tidak Valid'}
                                    </p>
                                )}
                            </div>
                        </motion.div>

                        {/* Pesan Cek NIK */}
                        <div className="max-w-md mx-auto w-full">
                            <AnimatePresence mode="wait">
                                {cekResult?.valid && (
                                    <motion.div
                                        key="nik-valid"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.4, ease: appleEase }}
                                        className="p-4 bg-emerald-50 border border-emerald-600/30 rounded-2xl mb-6 flex items-start gap-3.5"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-emerald-950">{cekResult.pesan}</p>
                                            <p className="text-xs font-medium text-emerald-950/75 mt-0.5">{cekResult.detail}</p>
                                            <div className="flex flex-wrap gap-2 mt-2.5">
                                                {cekResult.nama_kk && (
                                                    <p className="text-[11px] text-emerald-950 bg-white border border-emerald-950/10 px-2.5 py-1 rounded-full inline-block font-semibold">
                                                        KK: {cekResult.nama_kk}
                                                    </p>
                                                )}
                                                {cekResult.nama_rt && (
                                                    <p className="text-[11px] text-emerald-950 bg-white border border-emerald-950/10 px-2.5 py-1 rounded-full inline-block font-semibold">
                                                        RT: {cekResult.nama_rt}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {cekResult && !cekResult.valid && (
                                    <motion.div
                                        key="nik-invalid"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.4, ease: appleEase }}
                                        className="p-4 bg-emerald-950 text-white rounded-2xl mb-6 flex items-start gap-3.5 shadow-lg shadow-emerald-950/15"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-white font-bold text-sm">!</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-white">{cekResult.pesan}</p>
                                            {cekResult.detail && (
                                                <p className="text-xs text-white/80 mt-1 font-normal">{cekResult.detail}</p>
                                            )}
                                            {cekResult.aksi === 'hubungi_rt' && cekResult.kontak && (
                                                <div className="mt-3 pt-3 border-t border-white/15 text-xs text-white/90 font-normal">
                                                    <p className="font-bold text-emerald-300 mb-1">Hubungi Bendahara:</p>
                                                    <p>Nama: {cekResult.kontak.nama}</p>
                                                    <p>No HP: {cekResult.kontak.no_hp || '-'}</p>
                                                </div>
                                            )}
                                            {cekResult.aksi === 'login' && (
                                                <Link
                                                    href="/login"
                                                    className="inline-block mt-3 text-xs text-emerald-950 bg-white hover:bg-emerald-50 font-bold px-4 py-2 rounded-full transition-colors"
                                                >
                                                    Login ke Akun
                                                </Link>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* STEP 2 — Form Registrasi */}
                        <AnimatePresence>
                            {nikValid && (
                                <motion.form
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    transition={{ duration: 0.55, ease: appleEase }}
                                    onSubmit={submit}
                                    className="max-w-md mx-auto w-full space-y-6 pt-6 border-t border-emerald-950/10"
                                >
                                    <div className="text-center mb-2">
                                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                                            Langkah 2: Buat Kredensial Akun
                                        </p>
                                    </div>

                                    <div className="space-y-5">
                                        {/* Password */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                                Password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={data.password}
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    placeholder="Minimal 8 karakter..."
                                                    className="w-full px-4 py-3.5 pr-11 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium text-sm md:text-base"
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
                                            
                                            {/* Checklist Syarat Kata Sandi */}
                                            <div className="mt-3 p-4 bg-emerald-50/50 border border-emerald-950/10 rounded-xl">
                                                <p className="text-[11px] font-bold text-emerald-950/60 mb-2.5 uppercase tracking-wider">Syarat Kata Sandi:</p>
                                                <ul className="space-y-2">
                                                    <li className={`flex items-center gap-2 text-xs font-semibold transition-colors ${isCapitalized ? 'text-emerald-600' : 'text-red-500'}`}>
                                                        {isCapitalized ? (
                                                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                                        ) : (
                                                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                                                        )}
                                                        Diawali dengan huruf besar (kapital)
                                                    </li>
                                                    <li className={`flex items-center gap-2 text-xs font-semibold transition-colors ${isMinLength ? 'text-emerald-600' : 'text-red-500'}`}>
                                                        {isMinLength ? (
                                                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                                        ) : (
                                                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                                                        )}
                                                        Minimal 8 karakter (huruf/angka)
                                                    </li>
                                                </ul>
                                            </div>

                                            {errors.password && (
                                                <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>

                                        {/* Konfirmasi Password */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                                Konfirmasi Password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    placeholder="Ulangi password..."
                                                    className={`w-full px-4 py-3.5 pr-11 border rounded-2xl focus:ring-2 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium text-sm md:text-base ${
                                                        showMatchError
                                                            ? 'border-emerald-950 focus:border-emerald-950 focus:ring-emerald-950/15'
                                                            : passwordsMatch
                                                            ? 'border-emerald-600 focus:border-emerald-600 focus:ring-emerald-600/15'
                                                            : 'border-emerald-950/15 focus:border-emerald-600 focus:ring-emerald-600/15'
                                                    }`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-950/45 hover:text-emerald-600 transition-colors cursor-pointer"
                                                >
                                                    {showConfirmPassword ? (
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

                                            {/* Pesan Error HANYA Muncul Jika Panjang Sama / Lebih Tapi Beda */}
                                            {showMatchError && (
                                                <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                                    Password tidak cocok.
                                                </p>
                                            )}
                                            
                                            {/* Pesan Sukses Jika Cocok */}
                                            {passwordsMatch && data.password_confirmation && (
                                                <p className="mt-2 text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                    Password cocok.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-5 border-t border-emerald-950/10">
                                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-950/60 mb-4">
                                            Informasi Kontak (Opsional)
                                        </p>
                                        <div className="space-y-4">
                                            {/* Email */}
                                            <div>
                                                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                                    Alamat Email
                                                </label>
                                                <input
                                                    type="email"
                                                    value={data.email}
                                                    onChange={(e) => setData('email', e.target.value)}
                                                    placeholder="email@contoh.com"
                                                    className="w-full px-4 py-3.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium text-sm md:text-base"
                                                />
                                                {errors.email && (
                                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold">
                                                        {errors.email}
                                                    </p>
                                                )}
                                            </div>

                                            {/* No HP */}
                                            <div>
                                                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-950 mb-2">
                                                    No WhatsApp
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.no_hp}
                                                    onChange={(e) => setData('no_hp', e.target.value.replace(/\D/g, '').slice(0, 13))}
                                                    placeholder="08xxxxxxxxxx"
                                                    className="w-full px-4 py-3.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none transition-all bg-emerald-50/50 focus:bg-white text-emerald-950 placeholder:text-emerald-950/40 font-medium font-mono text-sm md:text-base"
                                                />
                                                {errors.no_hp && (
                                                    <p className="mt-2 text-xs text-white bg-emerald-950 px-3.5 py-2 rounded-xl font-semibold">
                                                        {errors.no_hp}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing || isFormInvalid}
                                        className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-full shadow-lg shadow-emerald-950/15 transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 text-base cursor-pointer"
                                    >
                                        {processing ? 'Memproses...' : 'Daftar & Masuk'}
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>

                        {/* ═══ BAGIAN BAWAH: TOMBOL KEMBALI ═══ */}
                        <div className="mt-10 pt-7 border-t border-emerald-950/10 max-w-md mx-auto w-full">
                            <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5">
                                <Link
                                    href="/login"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs md:text-sm font-bold text-emerald-950 hover:text-emerald-600 transition-colors bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-950/10 px-6 py-3 rounded-full"
                                >
                                    Kembali ke Login
                                </Link>
                                <Link
                                    href="/"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs md:text-sm font-bold text-emerald-950 hover:text-emerald-600 transition-colors bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-950/10 px-6 py-3 rounded-full"
                                >
                                    Beranda
                                </Link>
                            </div>
                        </div>

                    </div>
                </motion.div>
            </div>
        </>
    );
}