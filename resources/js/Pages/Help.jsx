import { Head, Link } from '@inertiajs/react';
import TautanWhatsAppOpbm from '@/Components/TautanWhatsAppOpbm';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect } from 'react';

export default function Help({ pengaturan, whatsapp_pendaftaran }) {
    const wilayahDefault = 'RT 15';

    useEffect(() => {
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }, []);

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
            id: 'daftar-akun',
            no: '01',
            title: 'Daftar Akun Warga',
            desc: 'Minta Ketua RT mendaftarkan NIK Anda. Setelah itu, buka Daftar, periksa NIK 16 digit, lalu buat kata sandi minimal 8 karakter berisi huruf dan angka.',
            link: ['/register', 'Daftar Akun Warga'],
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
        },
        {
            id: 'masuk-akun',
            no: '02',
            title: 'Masuk ke Akun',
            desc: 'Gunakan NIK, email, atau nomor HP yang terdaftar, lalu masukkan kata sandi akun. Jika lupa kata sandi, pilih Lupa Kata Sandi di halaman masuk.',
            link: ['/login', 'Masuk ke Akun'],
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
            ),
        },
        {
            id: 'cek-iuran',
            no: '03',
            title: 'Cek Tagihan',
            desc: 'Setelah masuk, buka menu Iuran dan pilih periode untuk melihat nominal, jatuh tempo jika tersedia, serta status tagihan.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
        },
        {
            id: 'bayar-iuran',
            no: '04',
            title: 'Bayar Iuran',
            desc: 'Pilih Midtrans untuk membayar secara daring atau Cash untuk membayar tunai ke Bendahara RT. Jika pembayaran Midtrans belum tercatat, gunakan Cek Status Pembayaran sebelum mencoba lagi.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
            ),
        },
        {
            id: 'unduh-kuitansi',
            no: '05',
            title: 'Unduh Kuitansi',
            desc: 'Di menu Iuran, buka Riwayat Pembayaran untuk periode yang sesuai. Pada tagihan berstatus Lunas, pilih Lihat Kuitansi atau unduh PDF-nya.',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
        },
        {
            id: 'jadwal-dan-pengaduan',
            no: '06',
            title: 'Jadwal dan Pengaduan',
            desc: 'Cek Jadwal Penjemputan sebelum menyiapkan sampah. Jika sampah belum diangkut atau ada kendala pembayaran, buka menu Pengaduan Warga setelah masuk dan pantau status laporannya.',
            link: ['/#jadwal-penjemputan', 'Lihat Jadwal Penjemputan'],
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
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-3 sm:px-5 md:px-10">
                        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
                            <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:bg-emerald-700 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </div>
                            <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                                <span className="font-bold text-lg text-emerald-950 tracking-tight">OPBM</span>
                                <span className="break-words text-[10px] font-semibold uppercase tracking-wider text-emerald-600 sm:text-xs">
                                    {pengaturan?.wilayah || wilayahDefault}
                                </span>
                            </div>
                        </Link>

                        <Link
                            href="/"
                            className="group text-xs md:text-sm font-semibold text-emerald-950 hover:text-emerald-600 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-950/10 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 transition-all sm:gap-2 sm:px-5"
                        >
                            <svg className="w-4 h-4 text-emerald-600 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span><span className="sr-only sm:not-sr-only">Kembali ke </span>Beranda</span>
                        </Link>
                    </div>
                </nav>

                {/* ═══ HEADER SECTION (APPLE KEYNOTE STYLE) ═══ */}
                <section className="relative overflow-hidden bg-emerald-950 py-12 md:py-16">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[340px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{
                            backgroundImage: `radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)`,
                            backgroundSize: '32px 32px',
                        }}
                    />

                    <div className="max-w-4xl mx-auto px-5 md:px-8 relative z-10 text-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 26 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.12, ease: appleEase }}
                            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-extrabold text-white leading-[1.08] tracking-[-0.03em]"
                        >
                            Panduan Warga OPBM
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 22 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.24, ease: appleEase }}
                            className="text-white/85 text-base md:text-xl mt-6 max-w-2xl mx-auto font-normal leading-relaxed"
                        >
                            Cara membuat akun, membayar iuran, mengambil kuitansi, dan melaporkan kendala.
                        </motion.p>
                        <nav aria-label="Jelajahi panduan" className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold text-emerald-200">
                            <a href="#daftar-akun" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Daftar dan Masuk</a>
                            <a href="#bayar-iuran" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Pembayaran</a>
                            <a href="#hubungi-bantuan" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Bantuan</a>
                        </nav>
                    </div>
                </section>

                {/* ═══ KONTEN TUTORIAL (BENTO GRID) ═══ */}
                <div className="mx-auto mt-8 max-w-7xl px-5 md:mt-12 md:px-10">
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

                    <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
                        <section id="privasi" className="scroll-mt-28 rounded-3xl border border-emerald-950/10 bg-white p-6">
                            <h2 className="text-xl font-bold text-emerald-950">Informasi Privasi</h2>
                            <p className="mt-3 leading-relaxed text-emerald-950/75">
                                OPBM menggunakan data warga untuk mengelola akun, iuran, dan setoran sampah.
                                Hubungi pengurus RT jika data akun atau keluarga perlu dikoreksi.
                            </p>
                        </section>
                        <section id="penggunaan" className="scroll-mt-28 rounded-3xl border border-emerald-950/10 bg-white p-6">
                            <h2 className="text-xl font-bold text-emerald-950">Panduan Penggunaan Akun</h2>
                            <p className="mt-3 leading-relaxed text-emerald-950/75">
                                Gunakan akun milik Anda sendiri dan jaga kerahasiaan kata sandi.
                                Gunakan menu Profil untuk memperbarui kontak atau kata sandi. Ketuk ikon lonceng untuk melihat notifikasi tagihan, jadwal, atau pengumuman.
                            </p>
                        </section>
                    </div>

                    {/* ═══ BANTUAN LEBIH LANJUT ═══ */}
                    <motion.div
                        id="hubungi-bantuan"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUpApple}
                        className="max-w-4xl mx-auto mt-20 md:mt-24 scroll-mt-28 bg-emerald-50/70 rounded-[2rem] p-8 md:p-14 border border-emerald-950/10 text-center relative overflow-hidden"
                    >
                        <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>

                        <h2 className="text-2xl md:text-4xl font-extrabold text-emerald-950 tracking-tight mb-3">
                            Hubungi Pengurus RT
                        </h2>
                        <p className="mx-auto mb-4 max-w-lg text-sm leading-relaxed text-emerald-950/75 md:text-base">
                            Jika NIK belum terdaftar, warga Sungai Asam RT 15 bisa meminta bantuan Ketua RT melalui WhatsApp.
                        </p>
                        {pengaturan?.alamat_sekretariat && (
                            <p className="mx-auto mb-4 max-w-lg break-words text-sm"><strong>Alamat sekretariat</strong><br />{pengaturan.alamat_sekretariat}</p>
                        )}
                        <TautanWhatsAppOpbm nomor={whatsapp_pendaftaran} />
                    </motion.div>
                </div>

            </div>
        </>
    );
}

/* ═══ KOMPONEN CARD ═══ */
function TutorialCard({ step, variants, appleEase }) {
    return (
        <motion.article
            id={step.id}
            variants={variants}
            whileHover={{ y: -8, transition: { duration: 0.35, ease: appleEase } }}
            className="group relative flex scroll-mt-28 flex-col justify-between overflow-hidden rounded-[2rem] border border-emerald-950/10 bg-white p-6 shadow-xs transition-shadow duration-300 hover:shadow-lg md:p-8"
        >
            <div>
                <div className="flex items-center gap-3.5 mb-7 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors duration-300">
                        {step.icon}
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                        Langkah {step.no}
                    </span>
                </div>

                <h2 className="font-bold text-emerald-950 text-xl md:text-2xl tracking-tight mb-3 relative z-10">
                    {step.title}
                </h2>
                <p className="text-sm md:text-base text-emerald-950/75 font-normal leading-relaxed relative z-10">
                    {step.desc}
                </p>
            </div>
            {step.link && <Link href={step.link[0]} className="mt-3 inline-flex min-h-11 w-fit items-center text-sm font-bold text-emerald-800 underline underline-offset-4">{step.link[1]}</Link>}
        </motion.article>
    );
}
