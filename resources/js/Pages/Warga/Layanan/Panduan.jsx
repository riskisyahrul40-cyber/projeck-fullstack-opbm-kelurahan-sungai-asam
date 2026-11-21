import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Panduan() {
    const [openFaq, setOpenFaq] = useState(null);

    const toggleFaq = (index) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: 'Apakah sampah organik dan anorganik wajib dipisah?',
            a: 'Sangat dianjurkan. Sampah organik membusuk dan mengeluarkan bau, sehingga diambil setiap hari. Sampah anorganik diambil berkala dan dapat didaur ulang untuk mengurangi beban TPA.',
        },
        {
            q: 'Bagaimana cara saya mendapatkan poin/bank sampah?',
            a: 'Kumpulkan sampah anorganik yang bersih dan kering (plastik, kaleng, kertas). Operator atau petugas akan menimbangnya dan mencatatnya ke akun Anda sebagai saldo atau poin.',
        },
        {
            q: 'Apakah saya harus membayar iuran jika sudah memilah sampah?',
            a: 'Ya, iuran bulanan tetap berlaku untuk membayar jasa operasional pengangkutan. Namun, sampah yang Anda pilah dan setorkan dapat dijual untuk menutupi atau mengurangi iuran tersebut.',
        },
        {
            q: 'Bagaimana jika jadwal penjemputan terlewat?',
            a: 'Operator tidak akan menunggu terlalu lama. Pastikan sampah sudah diletakkan di depan rumah sebelum jam penjemputan. Jika terlewat, Anda bisa meletakkannya kembali di jadwal berikutnya.',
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
                staggerChildren: 0.08,
                delayChildren: 0.05,
            },
        },
    };

    return (
        <>
            <Head title="Panduan OPBM" />

            <div className="max-w-5xl mx-auto pb-14 space-y-10 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">

                {/* ═══ HERO HEADER (HIJAU GELAP APPLE SHOWCASE) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 border border-white/10 p-7 md:p-11 lg:p-12 text-white"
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
                                Edukasi &amp; Tata Kelola
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-[-0.025em] leading-tight">
                                Panduan &amp;{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Edukasi OPBM
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-3 leading-relaxed font-normal">
                                Mengubah paradigma dari &ldquo;sampah sebagai masalah&rdquo; menjadi &ldquo;sampah sebagai berkah&rdquo; untuk lingkungan yang lebih asri.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ APA ITU OPBM ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 p-7 md:p-11 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-40 h-40 md:w-72 md:h-72 bg-emerald-50 rounded-bl-full pointer-events-none opacity-80" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3.5 mb-5">
                            <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                                    Pengenalan Sistem
                                </p>
                                <h2 className="text-xl md:text-3xl font-extrabold text-emerald-950 tracking-tight">
                                    Apa itu OPBM?
                                </h2>
                            </div>
                        </div>

                        <div className="space-y-4 text-emerald-950/75 leading-relaxed text-sm md:text-base font-normal">
                            <p>
                                <strong className="font-bold text-emerald-950">
                                    OPBM adalah Operator Pengumpul Sampah Berbasis Masyarakat
                                </strong>
                                , yaitu sistem tata kelola persampahan yang mengandalkan peran aktif warga dan pengemudi lokal (biasanya menggunakan kendaraan roda tiga atau bentor) untuk mengangkut sampah langsung dari rumah ke rumah.
                            </p>
                            <p>
                                Program ini digalakkan oleh pemerintah daerah—seperti di Kota Jambi dan Kabupaten Bungo—untuk menggantikan sistem lama yang bertumpu pada Tempat Pembuangan Sementara (TPS) terbuka yang sering menimbulkan bau dan penyakit.
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ CARA KERJA & TUJUAN UTAMA ═══ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Cara Kerja (Kartu Putih) */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        variants={fadeUpApple}
                        className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 p-7 md:p-8 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex items-center gap-3.5 mb-7">
                                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">Alur Operasional</p>
                                    <h3 className="text-xl font-extrabold text-emerald-950 tracking-tight">Cara Kerja OPBM</h3>
                                </div>
                            </div>

                            <ul className="space-y-6">
                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/80">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-emerald-950 text-base">Jemput Sampah dari Rumah</h4>
                                        <p className="text-emerald-950/70 mt-1 text-sm leading-relaxed">
                                            Operator mendatangi rumah warga secara rutin menggunakan gerobak motor (Germo) atau bentor.
                                        </p>
                                    </div>
                                </li>

                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/80">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-emerald-950 text-base">Pemisahan Jenis Sampah</h4>
                                        <ul className="text-emerald-950/70 mt-1.5 text-sm leading-relaxed space-y-1">
                                            <li>
                                                <strong className="font-bold text-emerald-950">Organik:</strong> Diambil setiap hari (sisa makanan).
                                            </li>
                                            <li>
                                                <strong className="font-bold text-emerald-950">Anorganik:</strong> Dijadwalkan berkala (plastik, kertas).
                                            </li>
                                        </ul>
                                    </div>
                                </li>

                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/80">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-emerald-950 text-base">Nilai Ekonomi</h4>
                                        <p className="text-emerald-950/70 mt-1 text-sm leading-relaxed">
                                            Sampah anorganik dijual ke bank sampah untuk pendapatan tambahan operator dan warga.
                                        </p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </motion.div>

                    {/* Tujuan Utama (Kartu Hijau Gelap) */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        variants={fadeUpApple}
                        className="bg-emerald-950 rounded-[2rem] shadow-xl shadow-emerald-950/15 border border-white/10 p-7 md:p-8 text-white relative overflow-hidden"
                    >
                        <div className="absolute -top-16 -right-16 w-56 h-56 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3.5 mb-7">
                                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 text-emerald-300 flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">Visi Lingkungan</p>
                                    <h3 className="text-xl font-extrabold text-white tracking-tight">Tujuan Utama</h3>
                                </div>
                            </div>

                            <ul className="space-y-6">
                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-emerald-300 border border-white/10">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-base text-white">Menghilangkan TPS Liar</h4>
                                        <p className="text-white/75 mt-1 text-sm leading-relaxed">
                                            Menutup tumpukan sampah terbuka di jalan agar kota lebih bersih dan sehat.
                                        </p>
                                    </div>
                                </li>

                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-emerald-300 border border-white/10">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-base text-white">Sirkuler Ekonomi</h4>
                                        <p className="text-white/75 mt-1 text-sm leading-relaxed">
                                            Mengubah sampah menjadi berkah melalui pemilahan dan daur ulang.
                                        </p>
                                    </div>
                                </li>

                                <li className="flex gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-emerald-300 border border-white/10">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-base text-white">Sinergi Warga</h4>
                                        <p className="text-white/75 mt-1 text-sm leading-relaxed">
                                            Melibatkan RT, Lurah, dan komunitas agar pengelolaan lingkungan mandiri.
                                        </p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </motion.div>
                </div>

                {/* ═══ KENALI JENIS SAMPAH (3 WARNA: PUTIH, HIJAU CERAH, HIJAU GELAP) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUpApple}
                    className="space-y-6"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">Klasifikasi Pemilahan</p>
                            <h2 className="text-xl md:text-3xl font-extrabold text-emerald-950 tracking-tight">
                                Kenali Jenis Sampah
                            </h2>
                            <p className="text-xs md:text-sm text-emerald-950/65 mt-0.5 font-medium">
                                Pemilahan yang tepat memudahkan proses daur ulang dan menjaga kebersihan lingkungan.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Organik */}
                        <motion.div
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className="bg-white rounded-[2rem] p-7 md:p-8 border border-emerald-950/10 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 transition-shadow duration-300"
                        >
                            <div className="flex items-center gap-4 mb-5">
                                <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-950/15 shrink-0">
                                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-3 py-0.5 rounded-full mb-1">
                                        Mudah Membusuk
                                    </span>
                                    <h3 className="text-xl md:text-2xl font-extrabold text-emerald-950 tracking-tight">
                                        Sampah Organik
                                    </h3>
                                </div>
                            </div>

                            <p className="text-emerald-950/80 mb-5 text-sm md:text-base font-medium leading-relaxed">
                                Contoh: Sisa makanan, sayuran, buah-buahan, daun kering, dan ranting.
                            </p>

                            <div className="bg-emerald-50/70 p-4 md:p-5 rounded-2xl border border-emerald-950/10">
                                <p className="text-xs md:text-sm text-emerald-950/75 leading-relaxed">
                                    <strong className="font-bold text-emerald-950">Cara Pembuangan:</strong> Diletakkan di wadah khusus (komposter) atau dibungkus plastik terpisah untuk dijemput setiap hari agar tidak menimbulkan bau.
                                </p>
                            </div>
                        </motion.div>

                        {/* Anorganik */}
                        <motion.div
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className="bg-white rounded-[2rem] p-7 md:p-8 border border-emerald-950/10 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 transition-shadow duration-300"
                        >
                            <div className="flex items-center gap-4 mb-5">
                                <div className="w-14 h-14 bg-emerald-950 rounded-2xl flex items-center justify-center text-emerald-300 shadow-md shadow-emerald-950/15 shrink-0">
                                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-white bg-emerald-950 px-3 py-0.5 rounded-full mb-1">
                                        Sulit Terurai
                                    </span>
                                    <h3 className="text-xl md:text-2xl font-extrabold text-emerald-950 tracking-tight">
                                        Sampah Anorganik
                                    </h3>
                                </div>
                            </div>

                            <p className="text-emerald-950/80 mb-5 text-sm md:text-base font-medium leading-relaxed">
                                Contoh: Botol plastik, kaleng, kertas, kardus, dan kemasan sachet.
                            </p>

                            <div className="bg-emerald-50/70 p-4 md:p-5 rounded-2xl border border-emerald-950/10">
                                <p className="text-xs md:text-sm text-emerald-950/75 leading-relaxed">
                                    <strong className="font-bold text-emerald-950">Cara Pembuangan:</strong> Dicuci bersih, dikeringkan, lalu diikat rapi. Dijadwalkan pengambilannya pada hari Jumat untuk didaur ulang.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ═══ MANFAAT BAGI WARGA ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    className="space-y-6"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="w-1.5 h-10 bg-emerald-950 rounded-full shrink-0" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">Dampak Langsung</p>
                            <h2 className="text-xl md:text-3xl font-extrabold text-emerald-950 tracking-tight">
                                Manfaat Bagi Warga
                            </h2>
                            <p className="text-xs md:text-sm text-emerald-950/65 mt-0.5 font-medium">
                                Dampak positif yang Anda rasakan langsung melalui pengelolaan sampah mandiri.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <motion.div
                            variants={fadeUpApple}
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className="bg-white p-6 md:p-7 rounded-3xl shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 transition-shadow duration-200"
                        >
                            <div className="w-12 h-12 bg-emerald-50 border border-emerald-200/80 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            </div>
                            <h3 className="font-extrabold text-emerald-950 text-lg mb-1.5 tracking-tight">Lingkungan Asri</h3>
                            <p className="text-emerald-950/70 text-sm leading-relaxed">
                                Bebas dari tumpukan sampah dan bau tak sedap di sekitar rumah.
                            </p>
                        </motion.div>

                        <motion.div
                            variants={fadeUpApple}
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className="bg-white p-6 md:p-7 rounded-3xl shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 transition-shadow duration-200"
                        >
                            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="font-extrabold text-emerald-950 text-lg mb-1.5 tracking-tight">Nilai Ekonomi</h3>
                            <p className="text-emerald-950/70 text-sm leading-relaxed">
                                Mendapatkan poin atau saldo dari sampah anorganik yang disetorkan.
                            </p>
                        </motion.div>

                        <motion.div
                            variants={fadeUpApple}
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className="bg-white p-6 md:p-7 rounded-3xl shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border border-emerald-950/10 transition-shadow duration-200"
                        >
                            <div className="w-12 h-12 bg-emerald-950 text-emerald-300 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="font-extrabold text-emerald-950 text-lg mb-1.5 tracking-tight">Jaminan Kesehatan</h3>
                            <p className="text-emerald-950/70 text-sm leading-relaxed">
                                Menekan risiko penyakit menular akibat sanitasi lingkungan yang buruk.
                            </p>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ═══ PERTANYAAN UMUM (ACCORDION 3 WARNA) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={fadeUpApple}
                    className="bg-emerald-50/60 rounded-[2rem] border border-emerald-950/10 p-6 md:p-10 space-y-6"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">Tanya Jawab Singkat</p>
                            <h2 className="text-xl md:text-2xl font-extrabold text-emerald-950 tracking-tight">
                                Pertanyaan Umum
                            </h2>
                        </div>
                    </div>

                    <div className="space-y-3.5">
                        {faqs.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            const nomor = String(idx + 1).padStart(2, '0');

                            return (
                                <div
                                    key={idx}
                                    className={`bg-white border rounded-3xl overflow-hidden transition-all duration-300 ${
                                        isOpen
                                            ? 'border-emerald-600/40 shadow-md shadow-emerald-950/5'
                                            : 'border-emerald-950/10 shadow-xs hover:border-emerald-600/30'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleFaq(idx)}
                                        className="w-full text-left px-5 md:px-7 py-5 flex justify-between items-center gap-4 bg-white hover:bg-emerald-50/40 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <span
                                                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 transition-colors duration-300 ${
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
                                                key="faq-body"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.35, ease: appleEase }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 md:px-7 pb-6">
                                                    <div className="border-t border-emerald-950/10 pt-4 pl-0 sm:pl-[46px]">
                                                        <p className="text-emerald-950/75 text-sm leading-relaxed">
                                                            {faq.a}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

            </div>
        </>
    );
}

Panduan.layout = (page) => <AppLayout title="Panduan OPBM">{page}</AppLayout>;