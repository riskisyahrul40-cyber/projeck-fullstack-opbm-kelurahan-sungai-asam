import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function Pengumuman() {
    const pengumuman = [
        {
            id: 1,
            tanggal: '15 Oktober 2026',
            judul: 'Sosialisasi Pemilahan Sampah Organik & Anorganik',
            isi: 'Diberitahukan kepada seluruh warga RT 15, akan diadakan sosialisasi terkait cara memilah sampah yang benar pada hari Minggu mendatang di Balai RT. Diharapkan kehadiran seluruh Kepala Keluarga.',
            tipe: 'Penting',
        },
        {
            id: 2,
            tanggal: '10 Oktober 2026',
            judul: 'Perubahan Jadwal Pengangkutan Sampah Anorganik',
            isi: 'Mulai bulan ini, pengambilan sampah anorganik (plastik, botol, kertas) yang sebelumnya hari Sabtu, dipindahkan menjadi hari Jumat pukul 07.00 - 10.00 WIB. Mohon warga mengikat rapi sampah plastiknya.',
            tipe: 'Info',
        },
        {
            id: 3,
            tanggal: '1 Oktober 2026',
            judul: 'Pembayaran Iuran Sampah Bulan Oktober',
            isi: 'Tagihan iuran sampah untuk bulan Oktober 2026 sudah terbit di aplikasi. Silakan melakukan pembayaran melalui Bendahara RT atau transfer melalui aplikasi sebelum tanggal 25 Oktober 2026.',
            tipe: 'Tagihan',
        },
    ];

    // Konfigurasi Badge 3 Warna (Putih, Hijau Cerah, Hijau Gelap)
    const tipeConfig = (tipe) => ({
        Penting: {
            badge: 'bg-emerald-950 text-white border-emerald-950',
            dot: 'bg-emerald-400',
            bar: 'bg-emerald-950',
        },
        Tagihan: {
            badge: 'bg-emerald-600 text-white border-emerald-600',
            dot: 'bg-white',
            bar: 'bg-emerald-600',
        },
        Info: {
            badge: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
            dot: 'bg-emerald-600',
            bar: 'bg-emerald-600',
        },
    }[tipe] || {
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
        dot: 'bg-emerald-600',
        bar: 'bg-emerald-600',
    });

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
                staggerChildren: 0.08,
                delayChildren: 0.08,
            },
        },
    };

    return (
        <>
            <Head title="Pengumuman — OPBM" />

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
                                Informasi &amp; Kebijakan RT
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                Papan{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Pengumuman
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-2.5 max-w-xl leading-relaxed font-normal">
                                Informasi terbaru seputar kegiatan lingkungan, jadwal operasional, dan kebijakan pengurus RT.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ DAFTAR PENGUMUMAN (3 WARNA: PUTIH, HIJAU CERAH, HIJAU GELAP) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="space-y-4 md:space-y-5"
                >
                    {pengumuman.map((item) => {
                        const tc = tipeConfig(item.tipe);

                        return (
                            <motion.div
                                key={item.id}
                                variants={fadeUpApple}
                                whileHover={{ y: -3, transition: { duration: 0.3, ease: appleEase } }}
                                className="bg-white rounded-[2rem] shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 hover:border-emerald-600/30 overflow-hidden transition-all duration-300"
                            >
                                <div className="p-6 md:p-8">
                                    {/* Baris Atas: Tanggal & Badge Tipe */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                        <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-950/65 bg-emerald-50/80 border border-emerald-950/10 px-3.5 py-1.5 rounded-full">
                                            <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span>{item.tanggal}</span>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border ${tc.badge}`}
                                        >
                                            <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`} />
                                            {item.tipe}
                                        </span>
                                    </div>

                                    {/* Judul Pengumuman */}
                                    <div className="flex items-start gap-3.5">
                                        <span className={`w-1.5 self-stretch rounded-full shrink-0 mt-1 mb-0.5 ${tc.bar}`} />
                                        <div className="min-w-0">
                                            <h3 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight leading-snug">
                                                {item.judul}
                                            </h3>
                                            <p className="text-sm md:text-[15px] text-emerald-950/75 leading-relaxed mt-3 font-normal">
                                                {item.isi}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* ═══ BANTUAN & KONTAK ═══ */}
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
                                Butuh Klarifikasi Terkait Pengumuman?
                            </p>
                            <p className="text-xs md:text-sm text-emerald-950/70 mt-0.5">
                                Hubungi pengurus RT setempat jika memerlukan informasi tambahan.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/warga/layanan/kontak"
                        className="w-full sm:w-auto px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs md:text-sm font-bold shadow-md shadow-emerald-950/15 transition-all duration-300 text-center shrink-0"
                    >
                        Hubungi Pengurus
                    </Link>
                </motion.div>

            </div>
        </>
    );
}

Pengumuman.layout = (page) => <AppLayout title="Pengumuman">{page}</AppLayout>;