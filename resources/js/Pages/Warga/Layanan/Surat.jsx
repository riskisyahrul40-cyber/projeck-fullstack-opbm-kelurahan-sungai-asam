import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LayananSurat({ surats = [] }) {
    const [openId, setOpenId] = useState(null);

    const toggleAccordion = (id) => {
        setOpenId(openId === id ? null : id);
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
            <Head title="Syarat Pembuatan Surat" />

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
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs text-emerald-200 uppercase tracking-widest font-bold mb-4">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                Administrasi &amp; Pelayanan
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                Syarat Pembuatan{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Surat Pengantar
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-2.5 leading-relaxed font-normal">
                                Silakan siapkan dokumen-dokumen berikut sebelum mengajukan pembuatan surat ke pengurus RT. Klik pada jenis surat untuk melihat persyaratannya.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ LIST SURAT (ACCORDION 3 WARNA) ═══ */}
                {surats.length === 0 ? (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUpApple}
                        className="bg-white rounded-[2rem] border border-emerald-950/10 shadow-xs p-12 text-center"
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-600 text-xs font-bold uppercase tracking-widest mb-3">
                            Belum Tersedia
                        </span>
                        <h3 className="text-lg font-extrabold text-emerald-950 tracking-tight">
                            Daftar Layanan Surat Kosong
                        </h3>
                        <p className="text-sm text-emerald-950/70 mt-1.5 max-w-md mx-auto">
                            Informasi persyaratan surat sedang diperbarui oleh pengurus RT.
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        className="space-y-3.5"
                    >
                        {surats.map((surat) => {
                            const isOpen = openId === surat.id;

                            return (
                                <motion.div
                                    key={surat.id}
                                    variants={fadeUpApple}
                                    className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${
                                        isOpen
                                            ? 'border-emerald-600/40 shadow-lg shadow-emerald-950/5'
                                            : 'border-emerald-950/10 shadow-xs hover:border-emerald-600/30'
                                    }`}
                                >
                                    {/* HEADER ACCORDION */}
                                    <button
                                        type="button"
                                        onClick={() => toggleAccordion(surat.id)}
                                        className="w-full px-5 md:px-7 py-5 flex items-center justify-between gap-4 text-left hover:bg-emerald-50/40 transition-colors cursor-pointer focus:outline-none"
                                    >
                                        <div className="flex items-center gap-4 min-w-0">
                                            <div
                                                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-colors duration-300 ${
                                                    isOpen
                                                        ? 'bg-emerald-600 text-white shadow-sm'
                                                        : 'bg-emerald-50 border border-emerald-200/80 text-emerald-950'
                                                }`}
                                            >
                                                {surat.ikon || (
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-base md:text-lg font-extrabold text-emerald-950 tracking-tight leading-snug">
                                                    {surat.nama}
                                                </h3>
                                                <p className="text-xs md:text-sm text-emerald-950/65 font-medium mt-0.5 line-clamp-2">
                                                    {surat.deskripsi}
                                                </p>
                                            </div>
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

                                    {/* KONTEN SYARAT */}
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                key="syarat-body"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.35, ease: appleEase }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 md:px-7 pb-6 pt-1">
                                                    <div className="bg-emerald-50/60 rounded-2xl p-5 md:p-6 border border-emerald-950/10">
                                                        <p className="font-bold text-emerald-600 mb-3.5 text-[11px] uppercase tracking-widest">
                                                            Dokumen yang Harus Disiapkan
                                                        </p>
                                                        <ul className="space-y-3">
                                                            {surat.syarat.map((syarat, index) => (
                                                                <li key={index} className="flex items-start gap-3">
                                                                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    </div>
                                                                    <span className="text-sm text-emerald-950/85 font-medium leading-relaxed">
                                                                        {syarat}
                                                                    </span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}

                {/* ═══ CATATAN TAMBAHAN (HIJAU GELAP KONTRAS TINGGI) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUpApple}
                    className="bg-emerald-950 text-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-emerald-950/10 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                    <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                                Informasi Tambahan
                            </p>
                            <p className="text-xs md:text-sm text-white/85 mt-1 leading-relaxed font-normal">
                                Waktu proses pembuatan surat maksimal 1–2 hari kerja setelah semua syarat diserahkan ke pengurus RT. Untuk informasi lebih lanjut, silakan hubungi pengurus melalui menu{' '}
                                <strong className="font-bold text-white">Kontak Pengurus</strong>.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/warga/layanan/kontak"
                        className="w-full sm:w-auto px-6 py-3 bg-white text-emerald-950 hover:bg-emerald-50 rounded-full text-xs font-bold uppercase tracking-wider shadow-md transition-all duration-300 text-center shrink-0"
                    >
                        Kontak Pengurus
                    </Link>
                </motion.div>

            </div>
        </>
    );
}

LayananSurat.layout = (page) => <AppLayout title="Layanan Surat">{page}</AppLayout>;