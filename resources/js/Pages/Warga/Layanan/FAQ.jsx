import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            q: 'Apa itu OPBM?',
            a: 'OPBM adalah Operator Pengumpul Sampah Berbasis Masyarakat, sistem tata kelola persampahan yang mengandalkan peran aktif warga dan pengemudi lokal (bentor) untuk mengangkut sampah langsung dari rumah ke rumah, menggantikan sistem TPS terbuka.',
        },
        {
            q: 'Bagaimana cara membayar Iuran Sampah?',
            a: 'Anda bisa membayar melalui menu "Iuran" di aplikasi. Pembayaran bisa dilakukan secara CASH (langsung ke Bendahara/Petugas) atau TRANSFER/QRIS dengan mengunggah bukti transfer.',
        },
        {
            q: 'Mengapa tagihan saya sama dengan tetangga satu KK?',
            a: 'Karena sistem OPBM menarik iuran berdasarkan Kepala Keluarga (KK), bukan per individu. Jadi jika Bapak/Ibu sudah membayar, seluruh anggota keluarga di KK tersebut otomatis berstatus Lunas.',
        },
        {
            q: 'Apa yang terjadi jika saya lupa meletakkan sampah?',
            a: 'Operator tidak akan menunggu terlalu lama. Sampah Anda bisa diletakkan di luar pada hari berikutnya, namun pastikan tidak menumpuk dan mengundang bau.',
        },
        {
            q: 'Bagaimana cara memilah sampah yang benar?',
            a: 'Pisahkan sampah menjadi dua: Organik (sisa makanan, sayur) dan Anorganik (plastik, botol, kertas). Sampah anorganik yang bersih dan kering memiliki nilai ekonomi dan bisa disetorkan ke Bank Sampah.',
        },
        {
            q: 'Apakah sampah anorganik saya dibeli?',
            a: 'Ya! Sampah anorganik yang bernilai ekonomis dapat dijual atau disetorkan ke bank sampah. Hasilnya menjadi pendapatan tambahan bagi operator dan masyarakat.',
        },
        {
            q: 'Bagaimana jika operator tidak datang?',
            a: 'Jika ada kendala operasional, pengurus RT akan memberikan pengumuman. Anda juga bisa menghubungi kontak pengurus di menu "Kontak".',
        },
    ];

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

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.06,
                delayChildren: 0.08,
            },
        },
    };

    return (
        <>
            <Head title="FAQ — OPBM" />

            <div className="max-w-4xl mx-auto pb-14 space-y-8 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
                
                {/* ═══ HERO HEADER (HIJAU GELAP APPLE SHOWCASE) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 border border-white/10 p-7 md:p-11 text-white"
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

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <div>
                            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs text-emerald-200 uppercase tracking-widest font-bold mb-4">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                Pusat Informasi Warga
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                Pertanyaan{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Umum (FAQ)
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-2.5 max-w-xl leading-relaxed font-normal">
                                Punya pertanyaan seputar layanan OPBM, pembayaran iuran, atau jadwal pengangkutan? Temukan jawabannya di bawah ini.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ DAFTAR PERTANYAAN (ACCORDION 3 WARNA) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="space-y-3.5"
                >
                    {faqs.map((faq, idx) => {
                        const isOpen = openIndex === idx;
                        const nomor = String(idx + 1).padStart(2, '0');

                        return (
                            <motion.div
                                key={idx}
                                variants={fadeUpApple}
                                className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${
                                    isOpen
                                        ? 'border-emerald-600/40 shadow-lg shadow-emerald-950/5'
                                        : 'border-emerald-950/10 shadow-xs hover:border-emerald-600/30'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    className="w-full text-left px-5 md:px-7 py-5 flex items-center justify-between gap-4 hover:bg-emerald-50/40 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3.5 md:gap-4 min-w-0">
                                        <span
                                            className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 transition-colors duration-300 ${
                                                isOpen
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200/80'
                                            }`}
                                        >
                                            {nomor}
                                        </span>
                                        <span className="font-bold text-emerald-950 text-sm md:text-base leading-snug">
                                            {faq.q}
                                        </span>
                                    </div>

                                    <span
                                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                                            isOpen
                                                ? 'bg-emerald-950 text-white rotate-180'
                                                : 'bg-emerald-50 text-emerald-950/70 border border-emerald-950/10'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            key="content"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.35, ease: appleEase }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-5 md:px-7 pb-6">
                                                <div className="border-t border-emerald-950/10 pt-4 pl-0 sm:pl-[52px]">
                                                    <p className="text-sm md:text-[15px] text-emerald-950/75 leading-relaxed font-normal">
                                                        {faq.a}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* ═══ BANTUAN LANJUTAN ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xs border border-emerald-950/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="w-1.5 h-11 bg-emerald-600 rounded-full shrink-0" />
                        <div>
                            <p className="font-extrabold text-emerald-950 text-base md:text-lg tracking-tight">
                                Masih Punya Pertanyaan Lain?
                            </p>
                            <p className="text-xs md:text-sm text-emerald-950/70 mt-0.5">
                                Hubungi pengurus RT setempat untuk mendapatkan informasi dan bantuan lebih lanjut.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/warga/layanan/kontak"
                        className="w-full sm:w-auto px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs md:text-sm font-bold shadow-md shadow-emerald-950/15 transition-all duration-300 text-center shrink-0"
                    >
                        Kontak Pengurus
                    </Link>
                </motion.div>

            </div>
        </>
    );
}

FAQ.layout = (page) => <AppLayout title="FAQ">{page}</AppLayout>;