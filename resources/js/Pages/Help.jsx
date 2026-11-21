import { Head, Link } from '@inertiajs/react';
import { motion, useScroll, useSpring } from 'framer-motion';

export default function Help({ pengaturan }) {
    const wilayahDefault = 'RT 15';

    // Progress bar tipis di bagian atas layar
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        restDelta: 0.001,
    });

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 32 },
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
                staggerChildren: 0.1,
                delayChildren: 0.08,
            },
        },
    };

    // Data Tutorial Khusus Warga
    const tutorials = [
        {
            no: '01',
            title: 'Daftar Akun Warga',
            desc: 'Buka halaman Daftar, masukkan 16 digit NIK Anda yang sudah didaftarkan oleh Bendahara RT, lalu buat password yang aman.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
        },
        {
            no: '02',
            title: 'Login ke Aplikasi',
            desc: 'Masuk menggunakan NIK yang sudah terdaftar atau Email/No HP (jika sudah diatur). Masukkan password yang telah dibuat.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
            ),
        },
        {
            no: '03',
            title: 'Pantau Tagihan',
            desc: 'Di Dashboard Warga, Anda bisa melihat ringkasan tagihan iuran sampah bulanan Anda secara transparan dan jelas.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
        },
        {
            no: '04',
            title: 'Lakukan Pembayaran',
            desc: 'Bayar iuran langsung via aplikasi (Transfer/QRIS dengan mengunggah bukti) atau serahkan uang tunai ke Petugas Cash/Bendahara.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
            ),
        },
        {
            no: '05',
            title: 'Atur Profil',
            desc: 'Klik foto profil di pojok kanan atas untuk mengubah nama, email, No HP, atau mengganti password Anda.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
        },
        {
            no: '06',
            title: 'Serahkan Sampah',
            desc: 'Letakkan sampah di depan rumah sesuai jadwal penjemputan (biasanya pagi hari) agar operator bentor bisa mengambilnya.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            ),
        },
    ];

    return (
        <>
            <Head title="Panduan Warga — OPBM" />

            <div className="min-h-screen bg-white text-emerald-950 font-sans antialiased pb-24 selection:bg-emerald-200 selection:text-emerald-950">
                
                {/* ═══ TOP SCROLL PROGRESS LINE ═══ */}
                <motion.div
                    style={{ scaleX }}
                    className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-400 via-white to-emerald-500 origin-left z-[60]"
                />

                {/* ═══ APPLE-STYLE FROSTED GLASS NAVBAR ═══ */}
                <nav className="bg-white/85 backdrop-blur-2xl border-b border-emerald-950/10 py-3.5 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-5 md:px-10 flex justify-between items-center">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:bg-emerald-700 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="font-bold text-lg text-emerald-950 tracking-tight">OPBM</span>
                                <span className="text-xs font-semibold text-emerald-600 tracking-wider uppercase">
                                    {pengaturan?.wilayah || wilayahDefault}
                                </span>
                            </div>
                        </Link>

                        <Link
                            href="/"
                            className="group text-xs md:text-sm font-semibold text-emerald-950 hover:text-emerald-600 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-950/10 px-5 py-2 rounded-full transition-all flex items-center gap-2"
                        >
                            <svg className="w-4 h-4 text-emerald-600 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span>Kembali ke Beranda</span>
                        </Link>
                    </div>
                </nav>

                {/* ═══ HEADER SECTION (APPLE KEYNOTE STYLE) ═══ */}
                <section className="relative overflow-hidden bg-emerald-950 pt-20 pb-28 md:pt-28 md:pb-36">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[340px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{
                            backgroundImage: `radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)`,
                            backgroundSize: '32px 32px',
                        }}
                    />

                    <div className="max-w-4xl mx-auto px-5 md:px-8 relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, ease: appleEase }}
                            className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/10 backdrop-blur-xl text-emerald-200 border border-white/20 rounded-full font-semibold text-xs tracking-widest uppercase mb-7"
                        >
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Panduan Khusus Warga
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 26 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.12, ease: appleEase }}
                            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-extrabold text-white leading-[1.08] tracking-[-0.03em]"
                        >
                            Cara Login &amp; <br className="hidden md:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                Menggunakan Aplikasi
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 22 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.24, ease: appleEase }}
                            className="text-white/85 text-base md:text-xl mt-6 max-w-2xl mx-auto font-normal leading-relaxed"
                        >
                            Ikuti langkah-langkah di bawah ini untuk mulai memantau iuran dan berkontribusi pada lingkungan yang lebih bersih.
                        </motion.p>
                    </div>
                </section>

                {/* ═══ KONTEN TUTORIAL (BENTO GRID) ═══ */}
                <div className="max-w-7xl mx-auto px-5 md:px-10 -mt-14 md:-mt-16 relative z-20">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
                    >
                        {tutorials.map((step) => (
                            <TutorialCard key={step.no} step={step} variants={fadeUpApple} appleEase={appleEase} />
                        ))}
                    </motion.div>

                    {/* ═══ BANTUAN LEBIH LANJUT ═══ */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUpApple}
                        className="max-w-4xl mx-auto mt-20 md:mt-24 bg-emerald-50/70 rounded-[2rem] p-8 md:p-14 border border-emerald-950/10 text-center relative overflow-hidden"
                    >
                        <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>

                        <h3 className="text-2xl md:text-4xl font-extrabold text-emerald-950 tracking-tight mb-3">
                            Masih Mengalami Kendala?
                        </h3>
                        <p className="text-emerald-950/75 text-sm md:text-base font-normal mb-9 max-w-lg mx-auto leading-relaxed">
                            Jika NIK Anda belum terdaftar atau Anda lupa password, silakan hubungi Bendahara RT setempat. Anda juga bisa masuk melalui tombol di bawah ini.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center gap-3.5">
                            <Link
                                href="/login"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm md:text-base px-8 py-4 rounded-full shadow-lg shadow-emerald-950/15 transition-all duration-300 hover:scale-[1.02]"
                            >
                                Masuk ke Aplikasi
                            </Link>
                            <Link
                                href="/register"
                                className="bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-950/15 font-semibold text-sm md:text-base px-8 py-4 rounded-full transition-all duration-300"
                            >
                                Daftar Akun Baru
                            </Link>
                        </div>
                    </motion.div>
                </div>

            </div>
        </>
    );
}

/* ═══ KOMPONEN CARD ═══ */
function TutorialCard({ step, variants, appleEase }) {
    return (
        <motion.div
            variants={variants}
            whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
            className="bg-white rounded-[2rem] p-8 md:p-9 border border-emerald-950/10 shadow-xs hover:shadow-2xl hover:shadow-emerald-950/10 relative overflow-hidden group transition-shadow duration-300 flex flex-col justify-between"
        >
            {/* Nomor Watermark */}
            <div className="absolute top-6 right-7 text-6xl font-extrabold text-emerald-950/[0.04] group-hover:text-emerald-600/10 transition-colors pointer-events-none select-none tabular-nums">
                {step.no}
            </div>

            <div>
                <div className="flex items-center gap-3.5 mb-7 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors duration-300">
                        {step.icon}
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                        Langkah {step.no}
                    </span>
                </div>

                <h4 className="font-bold text-emerald-950 text-xl md:text-2xl tracking-tight mb-3 relative z-10">
                    {step.title}
                </h4>
                <p className="text-sm md:text-base text-emerald-950/75 font-normal leading-relaxed relative z-10">
                    {step.desc}
                </p>
            </div>
        </motion.div>
    );
}