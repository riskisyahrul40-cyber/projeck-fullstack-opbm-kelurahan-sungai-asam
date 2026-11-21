import { Head, Link } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';

export default function Landing({ pengaturan, statistik }) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [faqOpen, setFaqOpen] = useState(0);
    const heroRef = useRef(null);

    // Ganti path foto ini dengan foto Anda di folder public/images/hero-bg.jpg
    const defaultHeroPhoto = pengaturan?.hero_bg || '/images/hero-bg.jpg';
    const fallbackHeroPhoto =
        'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=2070&q=85';

    const [heroImgSrc, setHeroImgSrc] = useState(defaultHeroPhoto);

    // Progress bar tipis di bagian atas layar
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        restDelta: 0.001,
    });

    // Animasi Scroll-Linked khas Apple pada Hero Section
    const { scrollYProgress: heroScroll } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });
    const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '22%']);
    const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.08]);
    const heroTextY = useTransform(heroScroll, [0, 1], ['0%', '35%']);
    const heroTextScale = useTransform(heroScroll, [0, 0.85], [1, 0.94]);
    const heroTextOpacity = useTransform(heroScroll, [0, 0.75], [1, 0]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const wilayah = 'RT 15';
    const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(num || 0);

    const toggleFaq = (index) => {
        setFaqOpen(faqOpen === index ? null : index);
    };

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 36 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.85, ease: appleEase },
        },
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.12,
                delayChildren: 0.08,
            },
        },
    };

    return (
        <>
            <Head title={`OPBM — ${wilayah}`} />

            <div className="min-h-screen bg-white text-emerald-950 overflow-x-hidden font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
                
                {/* ═══ TOP SCROLL PROGRESS LINE ═══ */}
                <motion.div
                    style={{ scaleX }}
                    className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-400 via-white to-emerald-500 origin-left z-[60]"
                />

                {/* ═══ APPLE-STYLE FROSTED GLASS NAVBAR ═══ */}
                <nav
                    className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
                        scrolled
                            ? 'bg-white/85 backdrop-blur-2xl border-b border-emerald-950/10 py-3'
                            : 'bg-emerald-950/35 backdrop-blur-md border-b border-white/15 py-3.5 md:py-4'
                    }`}
                >
                    <div className="max-w-7xl mx-auto px-5 md:px-10 flex justify-between items-center">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 ${
                                    scrolled
                                        ? 'bg-emerald-600 text-white shadow-sm'
                                        : 'bg-white/15 border border-white/25 text-white group-hover:bg-white/25'
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className={`font-bold text-lg tracking-tight transition-colors ${scrolled ? 'text-emerald-950' : 'text-white'}`}>
                                    OPBM
                                </span>
                                <span className={`text-xs font-semibold tracking-wider uppercase transition-colors ${scrolled ? 'text-emerald-600' : 'text-emerald-300'}`}>
                                    {wilayah}
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center gap-6">
                            <Link
                                href="/help"
                                className={`text-xs font-semibold tracking-wide transition-colors ${
                                    scrolled ? 'text-emerald-950/75 hover:text-emerald-600' : 'text-white/85 hover:text-white'
                                }`}
                            >
                                Panduan
                            </Link>
                            <Link
                                href="/login"
                                className={`text-xs font-semibold tracking-wide transition-colors ${
                                    scrolled ? 'text-emerald-950/75 hover:text-emerald-600' : 'text-white/85 hover:text-white'
                                }`}
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-300 ${
                                    scrolled
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                        : 'bg-white text-emerald-950 hover:bg-emerald-50'
                                }`}
                            >
                                Daftar
                            </Link>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setMobileMenu(!mobileMenu)}
                            aria-label="Toggle menu"
                            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                                scrolled ? 'bg-emerald-50 text-emerald-950' : 'bg-white/15 text-white'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {mobileMenu ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                                )}
                            </svg>
                        </button>
                    </div>

                    {/* Mobile Menu Dropdown */}
                    <AnimatePresence>
                        {mobileMenu && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.35, ease: appleEase }}
                                className={`md:hidden overflow-hidden border-t mt-3 ${
                                    scrolled
                                        ? 'bg-white/95 backdrop-blur-2xl border-emerald-950/10'
                                        : 'bg-emerald-950/95 backdrop-blur-2xl border-white/15'
                                }`}
                            >
                                <div className="px-5 py-5 space-y-2.5">
                                    <Link
                                        href="/help"
                                        className={`block w-full text-center py-2.5 rounded-full font-semibold text-sm ${
                                            scrolled ? 'bg-emerald-50 text-emerald-950' : 'bg-white/10 text-white'
                                        }`}
                                    >
                                        Panduan
                                    </Link>
                                    <Link
                                        href="/login"
                                        className={`block w-full text-center py-2.5 rounded-full font-semibold text-sm ${
                                            scrolled ? 'bg-emerald-50 text-emerald-950' : 'bg-white/10 text-white'
                                        }`}
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="block w-full text-center py-2.5 rounded-full font-semibold text-sm bg-emerald-600 text-white"
                                    >
                                        Daftar Sekarang
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </nav>

                {/* ═══ FULL-BLEED PHOTO HERO SECTION (APPLE KEYNOTE STYLE) ═══ */}
                <section
                    ref={heroRef}
                    className="relative min-h-[92vh] md:min-h-screen flex items-center justify-center overflow-hidden bg-emerald-950 pt-24 pb-20"
                >
                    {/* Background Foto Full-Bleed dengan Zoom-Out Entrance & Scroll Parallax */}
                    <motion.div
                        initial={{ scale: 1.12, opacity: 0.45 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 1.5, ease: appleEase }}
                        style={{ y: heroImageY, scale: heroImageScale }}
                        className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                        <img
                            src={heroImgSrc}
                            onError={() => {
                                if (heroImgSrc !== fallbackHeroPhoto) {
                                    setHeroImgSrc(fallbackHeroPhoto);
                                }
                            }}
                            alt={`Lingkungan Bersih OPBM ${wilayah}`}
                            className="w-full h-full object-cover object-center"
                        />
                    </motion.div>

                    {/* Overlay Hijau Gelap agar teks putih kontras tajam */}
                    <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/60 to-emerald-950/95 pointer-events-none" />

                    {/* Konten Hero Terpusat khas Apple */}
                    <motion.div
                        style={{ y: heroTextY, scale: heroTextScale, opacity: heroTextOpacity }}
                        className="relative z-10 max-w-5xl mx-auto px-5 md:px-8 text-center"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.15, ease: appleEase }}
                            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/25 text-emerald-200 text-xs md:text-sm font-semibold tracking-wide mb-7"
                        >
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Program Pemerintah Kota Jambi · {wilayah}
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 28 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.95, delay: 0.28, ease: appleEase }}
                            className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-extrabold text-white tracking-[-0.03em] leading-[1.06]"
                        >
                            Sampah Dijemput,
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                Kota Lebih Bersih
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.95, delay: 0.42, ease: appleEase }}
                            className="text-white/90 text-base sm:text-lg md:text-xl mt-6 md:mt-8 max-w-2xl mx-auto leading-relaxed font-normal"
                        >
                            OPBM (Operator Pengumpul Sampah Berbasis Masyarakat) adalah program inovatif untuk mengubah sistem pengelolaan sampah — dari TPS terbuka menjadi penjemputan langsung dari rumah ke rumah.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.56, ease: appleEase }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-9 md:mt-11"
                        >
                            <Link
                                href="/register"
                                className="group w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-sm md:text-base text-emerald-950 bg-white hover:bg-emerald-50 shadow-2xl shadow-emerald-950/40 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
                            >
                                <span>Mulai Bergabung</span>
                                <svg className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>

                            <Link
                                href="/login"
                                className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-sm md:text-base text-white bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/25 transition-all duration-300 flex items-center justify-center"
                            >
                                Sudah Punya Akun
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* Indikator Scroll Minimalis di Bawah Hero */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.1, duration: 0.8 }}
                        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/70"
                    >
                        <span className="text-[10px] font-semibold uppercase tracking-[0.25em]">Gulir</span>
                        <motion.div
                            animate={{ y: [0, 6, 0] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                            className="w-px h-6 bg-gradient-to-b from-white/80 to-transparent"
                        />
                    </motion.div>
                </section>

                {/* ═══ STATISTIK REAL-TIME (APPLE METRIC STRIP) ═══ */}
                <section className="relative z-20 max-w-6xl mx-auto px-5 md:px-8 -mt-12 md:-mt-16">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="bg-white/95 backdrop-blur-2xl rounded-[2rem] shadow-xl shadow-emerald-950/10 border border-emerald-950/10 p-7 md:p-11"
                    >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 md:divide-x divide-emerald-950/10 text-center">
                            <motion.div variants={fadeUpApple} className="px-2">
                                <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-600 tracking-tight tabular-nums">
                                    {formatNumber(statistik?.total_kk)}
                                </p>
                                <p className="text-xs font-semibold text-emerald-950/65 mt-2.5 uppercase tracking-widest">
                                    Kepala Keluarga
                                </p>
                            </motion.div>

                            <motion.div variants={fadeUpApple} className="px-2">
                                <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-950 tracking-tight tabular-nums">
                                    {formatNumber(statistik?.total_warga)}
                                </p>
                                <p className="text-xs font-semibold text-emerald-950/65 mt-2.5 uppercase tracking-widest">
                                    Jiwa Warga
                                </p>
                            </motion.div>

                            <motion.div variants={fadeUpApple} className="px-2">
                                <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-600 tracking-tight tabular-nums">
                                    {formatNumber(statistik?.total_kg_sampah)}
                                    <span className="text-base md:text-xl font-semibold ml-1 text-emerald-600">kg</span>
                                </p>
                                <p className="text-xs font-semibold text-emerald-950/65 mt-2.5 uppercase tracking-widest">
                                    Sampah Terkumpul
                                </p>
                            </motion.div>

                            <motion.div variants={fadeUpApple} className="px-2">
                                <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-950 tracking-tight tabular-nums">
                                    {formatNumber(statistik?.total_poin)}
                                </p>
                                <p className="text-xs font-semibold text-emerald-950/65 mt-2.5 uppercase tracking-widest">
                                    Poin Diraih
                                </p>
                            </motion.div>
                        </div>
                    </motion.div>
                </section>

                {/* ═══ DETAIL PENJELASAN OPBM ═══ */}
                <section className="py-24 md:py-36 bg-white mt-12 md:mt-16">
                    <div className="max-w-7xl mx-auto px-5 md:px-10">
                        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                            
                            {/* Pilar Visual Bergaya Apple Interactive Stack */}
                            <motion.div
                                variants={staggerContainer}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                className="lg:col-span-5 order-2 lg:order-1 space-y-4"
                            >
                                {[
                                    { step: '01', title: 'TPS Liar Dihilangkan' },
                                    { step: '02', title: 'Penjemputan Rumah ke Rumah' },
                                    { step: '03', title: 'Sampah Bernilai Ekonomi' },
                                ].map((item, index) => (
                                    <motion.div
                                        key={item.step}
                                        variants={fadeUpApple}
                                        whileHover={{ x: 6, transition: { duration: 0.25 } }}
                                        className="group bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-950/10 hover:border-emerald-600/40 rounded-3xl p-6 md:p-7 flex items-center gap-5 transition-colors duration-300"
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold text-base flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                            {index + 1}
                                        </div>
                                        <p className="font-bold text-emerald-950 text-lg md:text-xl tracking-tight">
                                            {item.title}
                                        </p>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Narasi Utama */}
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                variants={fadeUpApple}
                                className="lg:col-span-7 order-1 lg:order-2"
                            >
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
                                    Tentang Program
                                </p>
                                <h2 className="text-4xl md:text-6xl font-extrabold text-emerald-950 tracking-[-0.025em] leading-[1.1] mb-7">
                                    Apa itu <span className="text-emerald-600">OPBM</span>?
                                </h2>
                                <p className="text-emerald-950/75 text-base md:text-xl leading-relaxed mb-5 text-justify font-normal">
                                    <strong className="text-emerald-950 font-semibold">OPBM adalah Operator Pengumpul Sampah Berbasis Masyarakat</strong>, yaitu sistem tata kelola persampahan yang mengandalkan peran aktif warga dan pengemudi lokal (biasanya menggunakan kendaraan roda tiga atau bentor) untuk mengangkut sampah langsung dari rumah ke rumah.
                                </p>
                                <p className="text-emerald-950/75 text-base md:text-xl leading-relaxed text-justify mb-9 font-normal">
                                    Program ini digalakkan oleh pemerintah daerah—seperti di Kota Jambi dan Kabupaten Bungo—untuk menggantikan sistem lama yang bertumpu pada Tempat Pembuangan Sementara (TPS) terbuka yang sering menimbulkan bau dan penyakit.
                                </p>

                                <div className="p-6 md:p-7 bg-emerald-50 rounded-3xl border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-[0.2em] mb-1">
                                            Digagas Oleh
                                        </p>
                                        <p className="font-bold text-emerald-950 text-base md:text-lg tracking-tight">
                                            Wali Kota Jambi — Bapak Dr. dr. H. Maulana, M.K.M.
                                        </p>
                                    </div>
                                    <span className="self-start sm:self-center text-xs font-semibold text-white bg-emerald-600 px-3.5 py-1.5 rounded-full">
                                        Pemerintah Kota Jambi
                                    </span>
                                </div>
                            </motion.div>

                        </div>
                    </div>
                </section>

                {/* ═══ CARA KERJA OPBM (APPLE BENTO GRID) ═══ */}
                <section className="py-24 md:py-36 bg-emerald-50/60 border-y border-emerald-950/10">
                    <div className="max-w-7xl mx-auto px-5 md:px-10">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUpApple}
                            className="text-center max-w-3xl mx-auto mb-16 md:mb-20"
                        >
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
                                Alur Sistem
                            </p>
                            <h2 className="text-4xl md:text-6xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Cara Kerja OPBM
                            </h2>
                        </motion.div>

                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid md:grid-cols-3 gap-6 md:gap-8"
                        >
                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="bg-white p-8 md:p-10 rounded-[2rem] shadow-xs hover:shadow-xl hover:shadow-emerald-950/5 transition-shadow border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <div>
                                    <span className="inline-block text-xs font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-3.5 py-1 rounded-full mb-7">
                                        LANGKAH 01
                                    </span>
                                    <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-4">
                                        Jemput Sampah dari Rumah
                                    </h3>
                                    <p className="text-emerald-950/75 text-sm md:text-base leading-relaxed text-justify">
                                        Operator OPBM mendatangi rumah warga secara rutin menggunakan gerobak motor (Germo) atau bentor untuk mengambil sampah yang sudah disiapkan.
                                    </p>
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="bg-white p-8 md:p-10 rounded-[2rem] shadow-xs hover:shadow-xl hover:shadow-emerald-950/5 transition-shadow border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <div>
                                    <span className="inline-block text-xs font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-3.5 py-1 rounded-full mb-7">
                                        LANGKAH 02
                                    </span>
                                    <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-4">
                                        Pemisahan Jenis Sampah
                                    </h3>
                                    <ul className="text-emerald-950/75 text-sm md:text-base leading-relaxed space-y-3 text-justify">
                                        <li>
                                            <strong className="text-emerald-950 font-semibold">Organik (Basah):</strong> Sisa makanan, sayur diambil setiap hari karena berpotensi bau.
                                        </li>
                                        <li>
                                            <strong className="text-emerald-950 font-semibold">Anorganik (Kering):</strong> Plastik, botol, kertas dijadwalkan berkala (misal: Jumat).
                                        </li>
                                    </ul>
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="bg-white p-8 md:p-10 rounded-[2rem] shadow-xs hover:shadow-xl hover:shadow-emerald-950/5 transition-shadow border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <div>
                                    <span className="inline-block text-xs font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-3.5 py-1 rounded-full mb-7">
                                        LANGKAH 03
                                    </span>
                                    <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-4">
                                        Nilai Ekonomi
                                    </h3>
                                    <p className="text-emerald-950/75 text-sm md:text-base leading-relaxed text-justify">
                                        Sampah anorganik yang bernilai ekonomis dapat dijual atau disetorkan ke bank sampah untuk menjadi pendapatan tambahan bagi operator dan masyarakat.
                                    </p>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══ TUJUAN UTAMA OPBM ═══ */}
                <section className="py-24 md:py-36 bg-white">
                    <div className="max-w-7xl mx-auto px-5 md:px-10">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUpApple}
                            className="text-center max-w-3xl mx-auto mb-16 md:mb-20"
                        >
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
                                Visi &amp; Misi
                            </p>
                            <h2 className="text-4xl md:text-6xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Tujuan Utama Program
                            </h2>
                        </motion.div>

                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid md:grid-cols-3 gap-6 md:gap-8"
                        >
                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="group bg-emerald-50/60 rounded-[2rem] p-8 md:p-10 border border-emerald-950/10 hover:bg-white hover:shadow-2xl hover:shadow-emerald-950/10 transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-7 shadow-xs">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-3">
                                    Menghilangkan TPS Liar
                                </h3>
                                <p className="text-emerald-950/75 text-sm md:text-base leading-relaxed text-justify">
                                    Menutup tumpukan sampah terbuka di pinggir jalan agar kota lebih bersih, rapi, dan sehat untuk ditinggali.
                                </p>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="group bg-emerald-50/60 rounded-[2rem] p-8 md:p-10 border border-emerald-950/10 hover:bg-white hover:shadow-2xl hover:shadow-emerald-950/10 transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-7 shadow-xs">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-3">
                                    Sirkuler Ekonomi
                                </h3>
                                <p className="text-emerald-950/75 text-sm md:text-base leading-relaxed text-justify">
                                    Mengubah paradigma dari "sampah sebagai masalah" menjadi "sampah sebagai berkah" melalui pemilahan dan daur ulang.
                                </p>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
                                className="group bg-emerald-50/60 rounded-[2rem] p-8 md:p-10 border border-emerald-950/10 hover:bg-white hover:shadow-2xl hover:shadow-emerald-950/10 transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-7 shadow-xs">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-950 tracking-tight mb-3">
                                    Sinergi Warga
                                </h3>
                                <p className="text-emerald-950/75 text-sm md:text-base leading-relaxed text-justify">
                                    Melibatkan pengurus RT, lurah, dan komunitas lokal agar pengelolaan lingkungan lebih mandiri dan berkelanjutan.
                                </p>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══ DAMPAK NYATA BAGI WARGA (DARK FOREST SHOWCASE) ═══ */}
                <section className="py-24 md:py-36 bg-emerald-950 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">
                        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                variants={fadeUpApple}
                                className="lg:col-span-5 lg:sticky lg:top-32 text-center lg:text-left"
                            >
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-3">
                                    Manfaat Langsung
                                </p>
                                <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.025em] leading-[1.08] mb-5">
                                    Dampak Nyata Bagi Warga
                                </h2>
                                <p className="text-white/75 text-base md:text-lg leading-relaxed mb-8">
                                    Bukan sekadar teori, OPBM membawa perubahan langsung yang bisa dirasakan oleh masyarakat.
                                </p>
                                <Link
                                    href="/help"
                                    className="group inline-flex items-center gap-2 bg-white hover:bg-emerald-50 text-emerald-950 px-7 py-3.5 rounded-full font-bold text-sm transition-all duration-300"
                                >
                                    <span>Pelajari Selengkapnya</span>
                                    <svg className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            </motion.div>
                            
                            <motion.div
                                variants={staggerContainer}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
                            >
                                <motion.div
                                    variants={fadeUpApple}
                                    whileHover={{ y: -5 }}
                                    className="bg-white/[0.06] backdrop-blur-xl p-8 rounded-[2rem] border border-white/15 hover:border-emerald-300/60 hover:bg-white/[0.1] transition-all duration-300"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">01</span>
                                    <h4 className="text-xl font-bold text-white mt-3 mb-2.5">Lingkungan Bersih</h4>
                                    <p className="text-sm text-white/80 leading-relaxed">
                                        Berkurangnya tumpukan sampah di jalan dan bau tak sedap yang mengganggu pemandangan.
                                    </p>
                                </motion.div>

                                <motion.div
                                    variants={fadeUpApple}
                                    whileHover={{ y: -5 }}
                                    className="bg-white/[0.06] backdrop-blur-xl p-8 rounded-[2rem] border border-white/15 hover:border-emerald-300/60 hover:bg-white/[0.1] transition-all duration-300"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">02</span>
                                    <h4 className="text-xl font-bold text-white mt-3 mb-2.5">Tambahan Pendapatan</h4>
                                    <p className="text-sm text-white/80 leading-relaxed">
                                        Operator dan bank sampah mendapatkan nilai ekonomi dari penjualan sampah anorganik.
                                    </p>
                                </motion.div>

                                <motion.div
                                    variants={fadeUpApple}
                                    whileHover={{ y: -5 }}
                                    className="bg-white/[0.06] backdrop-blur-xl p-8 rounded-[2rem] border border-white/15 hover:border-emerald-300/60 hover:bg-white/[0.1] transition-all duration-300"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">03</span>
                                    <h4 className="text-xl font-bold text-white mt-3 mb-2.5">Kesehatan Terjaga</h4>
                                    <p className="text-sm text-white/80 leading-relaxed">
                                        Menekan angka penyakit yang bersumber dari sanitasi buruk dan genangan air kotor.
                                    </p>
                                </motion.div>

                                <motion.div
                                    variants={fadeUpApple}
                                    whileHover={{ y: -5 }}
                                    className="bg-white/[0.06] backdrop-blur-xl p-8 rounded-[2rem] border border-white/15 hover:border-emerald-300/60 hover:bg-white/[0.1] transition-all duration-300"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">04</span>
                                    <h4 className="text-xl font-bold text-white mt-3 mb-2.5">Kebersamaan Sosial</h4>
                                    <p className="text-sm text-white/80 leading-relaxed">
                                        Mempererat gotong royong antar warga dalam mengelola lingkungan RT masing-masing.
                                    </p>
                                </motion.div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* ═══ TESTIMONI WARGA ═══ */}
                <section className="py-24 md:py-36 bg-emerald-50/60 border-b border-emerald-950/10">
                    <div className="max-w-7xl mx-auto px-5 md:px-10">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUpApple}
                            className="text-center max-w-3xl mx-auto mb-16 md:mb-20"
                        >
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
                                Kata Mereka
                            </p>
                            <h2 className="text-4xl md:text-6xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Cerita dari Warga
                            </h2>
                        </motion.div>

                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid md:grid-cols-3 gap-6 md:gap-8"
                        >
                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -6, transition: { duration: 0.3, ease: appleEase } }}
                                className="bg-white p-8 md:p-9 rounded-[2rem] shadow-xs border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <p className="text-emerald-950/80 text-base leading-relaxed mb-8 font-normal">
                                    &ldquo;Sejak ada OPBM, lingkungan RT kami jauh lebih bersih. Tidak ada lagi tumpukan sampah di pinggir jalan. Anak-anak sekarang bisa bermain dengan nyaman.&rdquo;
                                </p>
                                <div className="flex items-center gap-3.5 pt-5 border-t border-emerald-950/10">
                                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                                        B
                                    </div>
                                    <div>
                                        <p className="font-bold text-emerald-950 text-sm">Budi Santoso</p>
                                        <p className="text-xs text-emerald-950/60">Warga {wilayah}</p>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -6, transition: { duration: 0.3, ease: appleEase } }}
                                className="bg-white p-8 md:p-9 rounded-[2rem] shadow-xs border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <p className="text-emerald-950/80 text-base leading-relaxed mb-8 font-normal">
                                    &ldquo;Saya sangat terbantu dengan pemisahan sampah. Sampah plastik yang saya kumpulkan bisa saya jual dan menambah uang belanja. Terima kasih OPBM!&rdquo;
                                </p>
                                <div className="flex items-center gap-3.5 pt-5 border-t border-emerald-950/10">
                                    <div className="w-10 h-10 rounded-full bg-emerald-950 text-white flex items-center justify-center font-bold text-sm">
                                        S
                                    </div>
                                    <div>
                                        <p className="font-bold text-emerald-950 text-sm">Siti Aminah</p>
                                        <p className="text-xs text-emerald-950/60">Ibu Rumah Tangga</p>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeUpApple}
                                whileHover={{ y: -6, transition: { duration: 0.3, ease: appleEase } }}
                                className="bg-white p-8 md:p-9 rounded-[2rem] shadow-xs border border-emerald-950/10 flex flex-col justify-between"
                            >
                                <p className="text-emerald-950/80 text-base leading-relaxed mb-8 font-normal">
                                    &ldquo;Menjadi operator bentor OPBM memberikan saya penghasilan tetap. Kami juga difasilitasi BPJS, jadi bekerja terasa lebih aman dan tenang.&rdquo;
                                </p>
                                <div className="flex items-center gap-3.5 pt-5 border-t border-emerald-950/10">
                                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-200 flex items-center justify-center font-bold text-sm">
                                        A
                                    </div>
                                    <div>
                                        <p className="font-bold text-emerald-950 text-sm">Agus Setiawan</p>
                                        <p className="text-xs text-emerald-950/60">Operator Bentor</p>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══ FAQ SINGKAT (APPLE MINIMALIST ACCORDION) ═══ */}
                <section className="py-24 md:py-36 bg-white">
                    <div className="max-w-3xl mx-auto px-5 md:px-8">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUpApple}
                            className="text-center mb-14 md:mb-16"
                        >
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
                                Pusat Informasi
                            </p>
                            <h2 className="text-4xl md:text-5xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                                Sering Ditanyakan
                            </h2>
                        </motion.div>

                        <div className="divide-y divide-emerald-950/10 border-y border-emerald-950/10">
                            {[
                                {
                                    q: 'Apakah layanan OPBM ini gratis?',
                                    a: 'Layanan pengangkutan sampah tidak sepenuhnya gratis. Warga dikenakan iuran bulanan yang sangat terjangkau (sesuai kesepakatan RT) untuk membayar operasional operator bentor.',
                                },
                                {
                                    q: 'Bagaimana jika saya lupa membayar iuran?',
                                    a: 'Anda akan menerima tagihan di aplikasi. Jika menunggak, Bendahara RT akan menghubungi Anda. Status pembayaran juga transparan dan bisa dilihat kapan saja melalui dashboard warga.',
                                },
                                {
                                    q: 'Apakah sampah organik dan anorganik harus dipisah?',
                                    a: 'Sangat disarankan. Sampah organik (sisa makanan) diambil setiap hari agar tidak bau. Sampah anorganik (plastik, kertas) diambil berkala dan bisa didaur ulang atau dijual.',
                                },
                                {
                                    q: 'Bagaimana cara mendaftar sebagai warga OPBM?',
                                    a: "Cukup hubungi Bendahara RT Anda untuk didaftarkan NIK-nya. Setelah itu, Anda bisa membuat akun sendiri melalui menu 'Daftar' di aplikasi ini.",
                                },
                            ].map((faq, idx) => {
                                const isOpen = faqOpen === idx;
                                return (
                                    <div key={idx} className="py-1">
                                        <button
                                            onClick={() => toggleFaq(idx)}
                                            className="w-full text-left py-5 font-bold text-emerald-950 hover:text-emerald-600 flex justify-between items-center gap-4 transition-colors cursor-pointer"
                                        >
                                            <span className="text-base md:text-lg tracking-tight">{faq.q}</span>
                                            <span
                                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                                                    isOpen ? 'rotate-45 bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-950'
                                                }`}
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" />
                                                </svg>
                                            </span>
                                        </button>
                                        <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.35, ease: appleEase }}
                                                    className="overflow-hidden"
                                                >
                                                    <p className="pb-6 pr-8 text-emerald-950/75 text-sm md:text-base leading-relaxed">
                                                        {faq.a}
                                                    </p>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ═══ CTA SECTION ═══ */}
                <section className="relative py-24 md:py-32 overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-800 to-emerald-950">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-white/10 rounded-full blur-[110px] pointer-events-none" />

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUpApple}
                        className="max-w-4xl mx-auto px-5 md:px-8 relative z-10 text-center"
                    >
                        <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.08] tracking-[-0.03em]">
                            Siap Jadi Bagian dari <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-white">
                                Kota Bersih?
                            </span>
                        </h2>
                        <p className="text-white/90 mt-5 text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
                            Bergabunglah bersama warga {wilayah} lainnya. Mari dukung program OPBM untuk lingkungan yang lebih asri.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-3.5 md:gap-4 mt-9 md:mt-10">
                            <Link
                                href="/register"
                                className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-sm md:text-base bg-white text-emerald-950 hover:bg-emerald-50 transition-all duration-300 hover:scale-[1.02] shadow-xl flex items-center justify-center"
                            >
                                Daftar Sekarang
                            </Link>
                            <Link
                                href="/help"
                                className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-sm md:text-base text-white bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-xl transition-all duration-300 flex items-center justify-center"
                            >
                                Lihat Panduan
                            </Link>
                        </div>
                    </motion.div>
                </section>

                {/* ═══ FOOTER ═══ */}
                <footer className="bg-emerald-950 text-white/70 py-14 md:py-16 border-t border-white/10">
                    <div className="max-w-7xl mx-auto px-5 md:px-10">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-12">
                            <div className="md:col-span-2">
                                <div className="flex items-center gap-3.5 mb-5">
                                    <div className="w-11 h-11 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-sm">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="font-bold text-xl text-white tracking-tight">OPBM</p>
                                        <p className="text-emerald-300 text-xs font-semibold tracking-widest uppercase mt-0.5">
                                            {wilayah} · Kota Jambi
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-white/70 leading-relaxed max-w-md text-justify">
                                    Sistem Operator Pengumpul Sampah Berbasis Masyarakat yang digagas oleh Pemerintah Kota Jambi untuk menciptakan lingkungan yang bersih, sehat, dan bernilai ekonomi.
                                </p>
                            </div>
                            
                            <div>
                                <h4 className="text-white font-semibold mb-4 uppercase tracking-widest text-xs">Navigasi</h4>
                                <ul className="space-y-2.5 text-sm">
                                    <li><Link href="/" className="hover:text-emerald-300 transition-colors">Beranda</Link></li>
                                    <li><Link href="/help" className="hover:text-emerald-300 transition-colors">Panduan Penggunaan</Link></li>
                                    <li><Link href="/login" className="hover:text-emerald-300 transition-colors">Login Warga</Link></li>
                                    <li><Link href="/register" className="hover:text-emerald-300 transition-colors">Daftar Akun</Link></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="text-white font-semibold mb-4 uppercase tracking-widest text-xs">Informasi</h4>
                                <ul className="space-y-2.5 text-sm">
                                    <li><a href="#" className="hover:text-emerald-300 transition-colors">Tentang Kami</a></li>
                                    <li><a href="#" className="hover:text-emerald-300 transition-colors">Kebijakan Privasi</a></li>
                                    <li><a href="#" className="hover:text-emerald-300 transition-colors">Syarat &amp; Ketentuan</a></li>
                                    <li><a href="#" className="hover:text-emerald-300 transition-colors">Hubungi Bantuan</a></li>
                                </ul>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
                            <p className="text-white/50 text-xs text-center md:text-left">
                                © {new Date().getFullYear()} OPBM {wilayah}. Hak Cipta Dilindungi.
                            </p>
                            
                            <div className="inline-flex items-center gap-2.5 bg-white/[0.06] border border-white/15 px-4 py-2 rounded-full">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                <p className="text-xs font-semibold text-white/85">
                                    Dikembangkan oleh <span className="text-emerald-300">Syahrul Riski Ramadan</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}