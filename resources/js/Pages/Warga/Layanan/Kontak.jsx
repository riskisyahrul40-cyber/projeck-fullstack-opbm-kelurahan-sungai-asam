import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function Kontak({ pengurus = [] }) {
    const tampilanPeran = {
        admin: {
            badgeStyle: 'bg-emerald-950 text-white',
            iconBoxStyle: 'bg-emerald-950 text-emerald-300',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
        },
        bendahara: {
            badgeStyle: 'bg-emerald-600 text-white',
            iconBoxStyle: 'bg-emerald-600 text-white',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
        petugas_cash: {
            badgeStyle: 'bg-emerald-50 text-emerald-950 border border-emerald-950/15',
            iconBoxStyle: 'bg-emerald-50 text-emerald-600 border border-emerald-200/80',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
        },
        paguyuban: {
            badgeStyle: 'bg-emerald-50 text-emerald-600 border border-emerald-200/80',
            iconBoxStyle: 'bg-emerald-950 text-white',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            ),
        },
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
                staggerChildren: 0.07,
                delayChildren: 0.08,
            },
        },
    };

    return (
        <>
            <Head title="Kontak Pengurus — OPBM" />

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
                                Layanan & Bantuan Warga
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                                Kontak{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    Pengurus
                                </span>
                            </h1>
                            <p className="text-white/80 text-sm md:text-base mt-2.5 max-w-xl leading-relaxed font-normal">
                                Hubungi pengurus RT atau pihak terkait jika Anda memiliki kendala seputar pengangkutan sampah, iuran, atau penggunaan aplikasi.
                            </p>
                        </div>

                        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-emerald-300 items-center justify-center shrink-0 shadow-lg">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ LIST KONTAK (3 WARNA: PUTIH, HIJAU CERAH, HIJAU GELAP) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
                >
                    {pengurus.length === 0 && (
                        <p className="rounded-3xl border border-emerald-950/10 bg-white p-6 text-sm md:col-span-2">Belum ada kontak pengurus yang tersedia.</p>
                    )}
                    {pengurus.map((k) => {
                        const tampilan = tampilanPeran[k.role] ?? tampilanPeran.admin;

                        return (
                            <motion.div
                                key={k.id}
                                variants={fadeUpApple}
                                whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
                                className="bg-white p-6 md:p-7 rounded-3xl border border-emerald-950/10 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 hover:border-emerald-600/30 transition-all duration-300 flex flex-col justify-between"
                            >
                                {/* Info Kontak */}
                                <div className="flex items-start gap-4 mb-6">
                                    <div aria-hidden="true" className={`size-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${tampilan.iconBoxStyle}`}>
                                        {tampilan.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <span className={`inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full mb-2 ${tampilan.badgeStyle}`}>
                                            {k.label_role}
                                        </span>
                                        <h3 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight break-words">
                                            {k.nama}
                                        </h3>
                                        {k.no_hp && <p className="mt-1 text-sm font-semibold text-emerald-950/75 tabular-nums">{k.no_hp}</p>}
                                    </div>
                                </div>

                                {/* Tombol WhatsApp */}
                                {k.whatsapp_url ? <a
                                    href={k.whatsapp_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Hubungi ${k.nama} via WhatsApp`}
                                    className="w-full inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs md:text-sm py-3.5 px-5 rounded-full shadow-md shadow-emerald-950/15 transition-all duration-300"
                                >
                                    <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                    </svg>
                                    Hubungi via WhatsApp
                                </a> : <p className="text-sm text-emerald-950/70">Nomor WhatsApp belum tersedia.</p>}
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* ═══ INFO JAM OPERASIONAL (HIJAU GELAP KONTRAS TINGGI) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUpApple}
                    className="bg-emerald-950 text-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-emerald-950/10 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                    <div className="flex items-start sm:items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                                Jam Operasional Layanan
                            </p>
                            <h3 className="font-extrabold text-white text-base md:text-lg tracking-tight mt-0.5">
                                Senin – Sabtu: 08:00 – 16:00 WIB
                            </h3>
                            <p className="text-xs md:text-sm text-white/75 mt-1">
                                Minggu &amp; Hari Libur: Tutup (Kecuali Keadaan Darurat)
                            </p>
                        </div>
                    </div>

                    <span className="self-start sm:self-center inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full text-xs font-bold text-emerald-200 uppercase tracking-wider shrink-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Respon Cepat
                    </span>
                </motion.div>

            </div>
        </>
    );
}

Kontak.layout = (page) => <AppLayout title="Kontak Pengurus">{page}</AppLayout>;
