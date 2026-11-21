import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function Jadwal() {
    const jadwal = [
        {
            hari: 'Senin',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
        },
        {
            hari: 'Selasa',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
        },
        {
            hari: 'Rabu',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
        },
        {
            hari: 'Kamis',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
        },
        {
            hari: 'Jumat',
            jam: '07:00 - 10:00',
            label: 'Layanan Terpadu',
            desc: 'Penjemputan rutin sekaligus pengambilan sampah bernilai ekonomis (plastik/kertas).',
            terpadu: true,
        },
        {
            hari: 'Sabtu',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
        },
        {
            hari: 'Minggu',
            jam: '07:00 - 10:00',
            label: 'Pengangkutan Rutin',
            desc: 'Operator akan menjemput sampah secara terjadwal. Mohon siapkan wadah di depan rumah.',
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
            <Head title="Jadwal Penjemputan — OPBM" />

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
                                Operasional Harian
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                Jadwal{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Penjemputan
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-2.5 max-w-xl leading-relaxed font-normal">
                                Operator OPBM mendatangi rumah Anda setiap hari. Pastikan sampah sudah siap diambil sebelum jam operasional berakhir.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ LIST JADWAL (3 WARNA: PUTIH, HIJAU CERAH, HIJAU GELAP) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
                >
                    {jadwal.map((item, idx) => (
                        <motion.div
                            key={idx}
                            variants={fadeUpApple}
                            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                            className={`p-6 rounded-3xl border transition-all duration-300 flex flex-col justify-between ${
                                item.terpadu
                                    ? 'bg-emerald-50/70 border-emerald-600/30 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5'
                                    : 'bg-white border-emerald-950/10 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 hover:border-emerald-600/30'
                            }`}
                        >
                            {/* Bagian Atas: Hari & Jam */}
                            <div className="flex justify-between items-start gap-3 mb-4">
                                <div className="flex items-center gap-3.5">
                                    <div
                                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                            item.terpadu
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-emerald-50 border border-emerald-200/80 text-emerald-600'
                                        }`}
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-extrabold text-emerald-950 tracking-tight">
                                        {item.hari}
                                    </h3>
                                </div>

                                <span className="bg-emerald-950 text-white text-xs font-bold px-3.5 py-1.5 rounded-full tabular-nums shrink-0">
                                    {item.jam} WIB
                                </span>
                            </div>

                            {/* Bagian Bawah: Label & Deskripsi */}
                            <div>
                                <span
                                    className={`inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2.5 ${
                                        item.terpadu
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-emerald-50 text-emerald-600 border border-emerald-200/80'
                                    }`}
                                >
                                    {item.label}
                                </span>
                                <p className="text-xs md:text-sm text-emerald-950/75 leading-relaxed font-normal">
                                    {item.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ═══ INFO PENTING (HIJAU GELAP KONTRAS TINGGI) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUpApple}
                    className="bg-emerald-950 text-white p-6 md:p-7 rounded-[2rem] shadow-xl shadow-emerald-950/10 border border-white/10 flex items-start gap-4"
                >
                    <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                            Catatan Penting
                        </p>
                        <p className="text-sm md:text-[15px] text-white/85 mt-1 leading-relaxed font-normal">
                            Pastikan wadah sampah tertutup rapat dan diletakkan di area yang mudah dijangkau oleh petugas. Hal ini untuk mencegah bau tidak sedap dan menjaga kebersihan lingkungan.
                        </p>
                    </div>
                </motion.div>

            </div>
        </>
    );
}

Jadwal.layout = (page) => <AppLayout title="Jadwal Penjemputan">{page}</AppLayout>;