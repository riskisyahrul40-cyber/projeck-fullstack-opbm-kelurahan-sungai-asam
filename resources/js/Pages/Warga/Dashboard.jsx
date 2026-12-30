import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WargaDashboard({ statistik = {}, tagihan = [], user, riwayat_keluarga, riwayat_pembayaran = [] }) {
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    const [waktu, setWaktu] = useState(new Date());

    // State untuk Buka/Tutup Riwayat (Default: false / tertutup)
    const [showRiwayat, setShowRiwayat] = useState(false);

    // State untuk Notifikasi Verifikasi
    const [showNotif, setShowNotif] = useState(false);
    const prevTunggakanRef = useRef(statistik.total_tunggakan);

    useEffect(() => {
        const t = setInterval(() => setWaktu(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    // Effect: Polling cek verifikasi pembayaran setiap 15 detik
    useEffect(() => {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        let konteksSuara;
        let timerNotifikasi;

        function siapkanSuara() {
            if (!AudioContext) return;

            try {
                konteksSuara ??= new AudioContext();
                if (konteksSuara.state === 'suspended') {
                    konteksSuara.resume().catch(() => {});
                }
            } catch {
                // Notifikasi visual tetap tersedia jika audio diblokir browser.
            }
        }

        function putarSuaraNotifikasi() {
            if (konteksSuara?.state !== 'running') return;

            const mulai = konteksSuara.currentTime;
            const nada = konteksSuara.createOscillator();
            const volume = konteksSuara.createGain();

            nada.frequency.value = 880;
            volume.gain.setValueAtTime(0, mulai);
            volume.gain.linearRampToValueAtTime(0.12, mulai + 0.02);
            volume.gain.exponentialRampToValueAtTime(0.001, mulai + 0.23);
            nada.connect(volume);
            volume.connect(konteksSuara.destination);
            nada.start(mulai);
            nada.stop(mulai + 0.24);
        }

        window.addEventListener('click', siapkanSuara, true);
        window.addEventListener('keydown', siapkanSuara, true);
        if (navigator.userActivation?.hasBeenActive) siapkanSuara();

        const interval = setInterval(() => {
            router.reload({
                only: ['statistik', 'tagihan', 'riwayat_pembayaran'],
                preserveState: true,
                preserveScroll: true,
                onSuccess: (page) => {
                    const newTunggakan = page.props.statistik.total_tunggakan;
                    if (newTunggakan < prevTunggakanRef.current) {
                        setShowNotif(true);
                        putarSuaraNotifikasi();
                        clearTimeout(timerNotifikasi);
                        timerNotifikasi = setTimeout(() => setShowNotif(false), 6000);
                    }
                    prevTunggakanRef.current = newTunggakan;
                },
            });
        }, 15000);

        return () => {
            clearInterval(interval);
            clearTimeout(timerNotifikasi);
            window.removeEventListener('click', siapkanSuara, true);
            window.removeEventListener('keydown', siapkanSuara, true);
            konteksSuara?.close().catch(() => {});
        };
    }, []);

    const jam = waktu.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
    const tanggal = waktu.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const hasTunggakan = Number(statistik.total_tunggakan || 0) > 0;

    // Helper visual status tagihan: Hijau = Lunas, Merah = Belum Bayar, Amber = Menunggu
    const getTagihanStyle = (status) => {
        if (status === 'LUNAS') {
            return {
                isLunas: true,
                rowBg: 'hover:bg-emerald-50/40',
                iconBg: 'bg-emerald-50 text-emerald-700 border border-emerald-300',
                amountColor: 'text-emerald-700',
                badgeBg: 'bg-emerald-50 text-emerald-700 border border-emerald-300',
                dotColor: 'bg-emerald-600',
                label: 'LUNAS',
            };
        }

        if (status === 'MENUNGGU_VERIFIKASI' || status === 'MENUNGGU') {
            return {
                isLunas: false,
                rowBg: 'bg-amber-50/30 hover:bg-amber-50/60',
                iconBg: 'bg-amber-100 text-amber-800 border border-amber-300',
                amountColor: 'text-amber-800',
                badgeBg: 'bg-amber-50 text-amber-800 border border-amber-300',
                dotColor: 'bg-amber-500 animate-pulse',
                label: 'MENUNGGU',
            };
        }

        return {
            isLunas: false,
            rowBg: 'bg-red-50/30 hover:bg-red-50/60',
            iconBg: 'bg-red-600 text-white',
            amountColor: 'text-red-700',
            badgeBg: 'bg-red-50 text-red-700 border border-red-300',
            dotColor: 'bg-red-600',
            label: status || 'BELUM BAYAR',
        };
    };

    // Kurva animasi cubic-bezier khas Apple
    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 24 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.75, ease: appleEase },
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
            <Head title="Dashboard Warga" />

            {/* ═══ NOTIFIKASI VERIFIKASI ═══ */}
            <AnimatePresence>
                {showNotif && (
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.92 }}
                        transition={{ duration: 0.45, ease: appleEase }}
                        className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-md"
                    >
                        <div className="bg-emerald-950 text-white px-5 py-4 rounded-2xl shadow-2xl shadow-emerald-950/30 flex items-center gap-4 border border-white/15 backdrop-blur-xl">
                            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <p className="font-bold text-base tracking-tight">Pembayaran Diverifikasi!</p>
                                <p className="text-white/80 text-xs font-normal leading-relaxed mt-0.5">
                                    Pembayaran iuran Anda telah dikonfirmasi Lunas oleh Bendahara.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowNotif(false)}
                                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
                                aria-label="Tutup notifikasi"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="space-y-8 max-w-7xl mx-auto pb-14 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">

                {/* ═══ HERO SECTION (APPLE DARK EMERALD SHOWCASE) ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 p-8 md:p-12 text-white border border-white/10"
                >
                    <div className="absolute -top-28 -right-28 w-96 h-96 bg-emerald-500/25 rounded-full blur-[100px] pointer-events-none" />
                    <div className="absolute -bottom-28 -left-28 w-80 h-80 bg-emerald-600/20 rounded-full blur-[90px] pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-[0.07] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)', backgroundSize: '28px 28px' }}
                    />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide text-emerald-200 mb-6">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Program Pemerintah Kota Jambi
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.03em] mb-4 leading-[1.1]">
                            Selamat Datang di <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                OPBM
                            </span>{' '}
                            Kota Jambi
                        </h1>

                        <p className="text-white/85 text-base md:text-lg leading-relaxed max-w-3xl mb-8 font-normal">
                            Operator Pengumpul Sampah Berbasis Masyarakat. Program tata kelola sampah inovatif di bawah kepemimpinan{' '}
                            <strong className="text-white font-semibold">Wali Kota Maulana</strong> dan{' '}
                            <strong className="text-white font-semibold">Wakil Wali Kota Diza Hazra Aljosha</strong> untuk mewujudkan Jambi yang lebih bersih dan asri.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm font-semibold">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full backdrop-blur-xl text-white">
                                <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {tanggal}
                            </span>
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full backdrop-blur-xl font-mono tabular-nums text-white">
                                <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {jam} WIB
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ STATISTIK WARGA (HIJAU = LUNAS, MERAH = TUNGGAKAN) ═══ */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5"
                >
                    <StatCard
                        variants={fadeUpApple}
                        appleEase={appleEase}
                        label="Total Tagihan"
                        value={rupiah(statistik.total_tagihan)}
                        valueColor="text-emerald-950"
                        cardClass="bg-white border-emerald-950/10"
                        iconWrap="bg-emerald-50 text-emerald-950 border border-emerald-950/10"
                        icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        }
                    />
                    <StatCard
                        variants={fadeUpApple}
                        appleEase={appleEase}
                        label="Sudah Lunas"
                        value={rupiah(statistik.total_lunas)}
                        valueColor="text-emerald-700"
                        cardClass="bg-emerald-50/60 border-emerald-200"
                        iconWrap="bg-emerald-600 text-white"
                        icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                    <StatCard
                        variants={fadeUpApple}
                        appleEase={appleEase}
                        label="Tunggakan"
                        value={rupiah(statistik.total_tunggakan)}
                        valueColor={hasTunggakan ? 'text-red-700' : 'text-emerald-700'}
                        cardClass={hasTunggakan ? 'bg-red-50/70 border-red-200' : 'bg-white border-emerald-950/10'}
                        iconWrap={hasTunggakan ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}
                        icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                    <StatCard
                        variants={fadeUpApple}
                        appleEase={appleEase}
                        label="Poin Sampah"
                        value={`${statistik.poin || 0} Poin`}
                        valueColor="text-emerald-700"
                        cardClass="bg-white border-emerald-950/10"
                        iconWrap="bg-emerald-50 text-emerald-700 border border-emerald-200"
                        icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                        }
                    />
                </motion.div>

                {/* ═══ TAGIHAN TERBARU (HIJAU = SUDAH BAYAR, MERAH = BELUM BAYAR) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 flex flex-wrap justify-between items-center gap-4 bg-emerald-50/40">
                        <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="font-bold text-emerald-950 text-lg md:text-xl tracking-tight leading-tight">
                                    Tagihan Terbaru
                                </h2>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                        Hijau = Sudah Bayar
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-700 bg-red-50 border border-red-300 px-2.5 py-0.5 rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                        Merah = Belum Bayar
                                    </span>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/warga/iuran"
                            className="group inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-emerald-950 hover:text-white bg-white hover:bg-emerald-600 border border-emerald-950/15 hover:border-emerald-600 px-5 py-2.5 rounded-full transition-all duration-300"
                        >
                            <span>Lihat Semua</span>
                            <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>

                    <div className="divide-y divide-emerald-950/10">
                        {tagihan.length === 0 ? (
                            <div className="p-12 text-center flex flex-col items-center justify-center">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-950/10 text-emerald-600 flex items-center justify-center mb-3">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <p className="text-emerald-950 font-bold">Belum ada tagihan saat ini.</p>
                                <p className="text-xs text-emerald-950/60 mt-1">Tagihan iuran bulanan Anda akan muncul di sini.</p>
                            </div>
                        ) : (
                            tagihan.map((t) => {
                                const style = getTagihanStyle(t.status);
                                return (
                                    <div
                                        key={t.id}
                                        className={`px-6 md:px-8 py-5 flex justify-between items-center gap-3 transition-colors duration-200 group ${style.rowBg}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-base transition-transform duration-200 group-hover:scale-105 ${style.iconBg}`}
                                            >
                                                {t.judul.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-emerald-950 text-sm md:text-base">{t.judul}</p>
                                                <p className="text-xs text-emerald-950/60 font-medium mt-0.5">{t.bulan}</p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end text-right">
                                            <p className={`font-extrabold text-base md:text-lg tabular-nums ${style.amountColor}`}>
                                                {rupiah(t.jumlah)}
                                            </p>
                                            {t.status !== 'BELUM' && (
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-0.5 rounded-full mt-1 ${style.badgeBg}`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${style.dotColor}`} />
                                                    {style.label}
                                                </span>
                                            )}
                                            {['BELUM', 'DITOLAK'].includes(t.status) && (
                                                <Link
                                                    href="/warga/iuran"
                                                    data={{ tagihan: t.id }}
                                                    aria-label={`Bayar ${t.judul}`}
                                                    className="mt-2 inline-flex min-h-9 items-center justify-center rounded-full bg-emerald-700 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                                                >
                                                    Bayar
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </motion.div>

                {/* ═══ RIWAYAT PEMBAYARAN (DENGAN TOMBOL TOGGLE) ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 overflow-hidden"
                >
                    <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-2xl bg-white border border-emerald-950/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="font-bold text-emerald-950 text-lg md:text-xl tracking-tight">
                                    Cek Riwayat Pembayaran
                                </h2>
                                <p className="text-xs md:text-sm text-emerald-950/65 mt-0.5">
                                    Klik tombol di samping untuk melihat seluruh riwayat pembayaran Anda dari bulan ke bulan.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setShowRiwayat(!showRiwayat)}
                            className={`px-6 py-3 rounded-full font-bold text-xs md:text-sm transition-all duration-300 flex items-center gap-2 shrink-0 cursor-pointer ${
                                showRiwayat
                                    ? 'bg-emerald-950 text-white hover:bg-emerald-950/90'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-950/15'
                            }`}
                        >
                            <span>{showRiwayat ? 'Tutup Tagihan' : 'Lihat Tagihan'}</span>
                            <svg
                                className={`w-4 h-4 transition-transform duration-300 ${showRiwayat ? 'rotate-180' : ''}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2.5"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>

                    <AnimatePresence>
                        {showRiwayat && riwayat_keluarga && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.4, ease: appleEase }}
                                className="overflow-hidden"
                            >
                                <div className="p-6 md:p-8 bg-white">
                                    <div className="mb-6 p-5 bg-emerald-50/80 rounded-2xl border border-emerald-950/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-3.5">
                                            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                                                {riwayat_keluarga.nama_kk?.charAt(0) || 'W'}
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-widest">
                                                    Akun Warga
                                                </p>
                                                <p className="font-bold text-lg text-emerald-950 leading-tight">
                                                    {riwayat_keluarga.nama_kk}
                                                </p>
                                                <p className="text-xs text-emerald-950/65 font-mono mt-0.5">
                                                    NIK: {riwayat_keluarga.nik_kk}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="self-start sm:self-center text-xs font-bold text-emerald-950 bg-white border border-emerald-950/10 px-3.5 py-1.5 rounded-full">
                                            Kepala Keluarga Terdaftar
                                        </span>
                                    </div>

                                    {riwayat_pembayaran.length === 0 ? (
                                        <div className="text-center py-8 text-emerald-950/65 font-medium bg-emerald-50/50 rounded-2xl border border-dashed border-emerald-950/15">
                                            Belum ada riwayat tagihan untuk akun Anda.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {riwayat_pembayaran.map((bulan, idx) => {
                                                const isLunas = bulan.status === 'LUNAS';
                                                return (
                                                    <div
                                                        key={idx}
                                                        className={`border rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-md ${
                                                            isLunas ? 'border-emerald-200 hover:shadow-emerald-950/5' : 'border-red-200 hover:shadow-red-950/5'
                                                        }`}
                                                    >
                                                        <div
                                                            className={`px-5 py-4 flex justify-between items-center border-b ${
                                                                isLunas
                                                                    ? 'bg-emerald-50/80 border-emerald-200'
                                                                    : 'bg-red-50/80 border-red-200'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div
                                                                    className={`w-2 h-8 rounded-full ${
                                                                        isLunas ? 'bg-emerald-600' : 'bg-red-600'
                                                                    }`}
                                                                />
                                                                <div>
                                                                    <h3 className="font-bold text-base text-emerald-950">
                                                                        {bulan.bulan_label}
                                                                    </h3>
                                                                    <p className="text-xs font-medium mt-0.5 text-emerald-950/65">
                                                                        {bulan.items.length} Tagihan
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="text-right">
                                                                <p
                                                                    className={`font-extrabold text-lg tabular-nums ${
                                                                        isLunas ? 'text-emerald-700' : 'text-red-700'
                                                                    }`}
                                                                >
                                                                    {rupiah(bulan.total_tagihan)}
                                                                </p>
                                                                <span
                                                                    className={`inline-block text-[10px] font-bold px-3 py-0.5 rounded-full mt-1 border ${
                                                                        isLunas
                                                                            ? 'bg-white border-emerald-300 text-emerald-700'
                                                                            : 'bg-white border-red-300 text-red-700'
                                                                    }`}
                                                                >
                                                                    {isLunas ? 'LUNAS' : 'BELUM LUNAS'}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="p-4 md:px-5 bg-white divide-y divide-emerald-950/10">
                                                            {bulan.items.map((item, i) => {
                                                                const itemStyle = getTagihanStyle(item.status);
                                                                return (
                                                                    <div key={i} className="flex justify-between items-center py-2.5 text-sm">
                                                                        <span className="text-emerald-950 font-medium">{item.judul}</span>
                                                                        <span className={`font-bold tabular-nums ${itemStyle.amountColor}`}>
                                                                            {rupiah(item.jumlah)}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* ═══ KONSEP & CARA KERJA (APPLE BENTO GRID) ═══ */}
                <div className="pt-4">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUpApple}
                        className="text-center mb-10"
                    >
                        <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-4 py-1.5 rounded-full mb-3">
                            Alur Pengelolaan
                        </span>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-emerald-950 tracking-[-0.025em]">
                            Bagaimana OPBM Bekerja?
                        </h2>
                        <p className="text-emerald-950/70 mt-2.5 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                            Sistem tata kelola sampah terpadu dari hulu (rumah tangga) ke hilir (depo transfer) yang mengedepankan ekonomi sirkular.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        <EduCard
                            variants={fadeUpApple}
                            appleEase={appleEase}
                            step="01"
                            title="Penjemputan dari Rumah"
                            desc="Sampah rumah tangga dijemput langsung menggunakan armada bentor oleh petugas pengumpul lokal tanpa perlu membuang ke TPS liar."
                            variant="light"
                            icon={
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            }
                        />
                        <EduCard
                            variants={fadeUpApple}
                            appleEase={appleEase}
                            step="02"
                            title="Pengalihan ke Depo Transfer"
                            desc="Sampah dibawa ke depo transfer terpusat. Pemkot Jambi secara bertahap menutup TPS terbuka di pinggir jalan untuk menjaga estetika kota."
                            variant="tint"
                            icon={
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                            }
                        />
                        <EduCard
                            variants={fadeUpApple}
                            appleEase={appleEase}
                            step="03"
                            title="Ekonomi Sirkular"
                            desc="Sampah dipilah di tingkat lokal. Sampah anorganik yang bernilai ekonomis dapat dijual, memberikan pendapatan tambahan dan membuka lapangan kerja."
                            variant="dark"
                            icon={
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            }
                        />
                    </motion.div>
                </div>

            </div>
        </>
    );
}

function EduCard({ step, title, desc, variant = 'light', icon, variants, appleEase }) {
    const styles = {
        light: {
            card: 'bg-white text-emerald-950 border-emerald-950/10',
            icon: 'bg-emerald-50 text-emerald-600 border border-emerald-200/80',
            badge: 'text-emerald-600',
            desc: 'text-emerald-950/75',
        },
        tint: {
            card: 'bg-emerald-50/75 text-emerald-950 border-emerald-950/10',
            icon: 'bg-emerald-600 text-white',
            badge: 'text-emerald-600',
            desc: 'text-emerald-950/75',
        },
        dark: {
            card: 'bg-emerald-950 text-white border-white/10',
            icon: 'bg-emerald-600 text-white',
            badge: 'text-emerald-300',
            desc: 'text-white/80',
        },
    }[variant];

    return (
        <motion.div
            variants={variants}
            whileHover={{ y: -6, transition: { duration: 0.35, ease: appleEase } }}
            className={`relative overflow-hidden p-7 md:p-8 rounded-[2rem] border ${styles.card} shadow-xs hover:shadow-xl hover:shadow-emerald-950/10 transition-shadow duration-300 group`}
        >
            <span className="absolute right-6 top-5 text-6xl font-extrabold opacity-[0.06] select-none pointer-events-none tabular-nums">
                {step}
            </span>
            <div className="flex items-center gap-3.5 mb-6">
                <div className={`w-12 h-12 rounded-2xl ${styles.icon} flex items-center justify-center shrink-0`}>
                    {icon}
                </div>
                <span className={`text-xs font-bold uppercase tracking-widest ${styles.badge}`}>
                    Tahap {step}
                </span>
            </div>
            <h3 className="font-bold text-xl tracking-tight mb-2.5">{title}</h3>
            <p className={`text-sm leading-relaxed ${styles.desc}`}>{desc}</p>
        </motion.div>
    );
}

function StatCard({ label, value, valueColor, cardClass = 'bg-white border-emerald-950/10', iconWrap, icon, variants, appleEase }) {
    return (
        <motion.div
            variants={variants}
            whileHover={{ y: -4, transition: { duration: 0.3, ease: appleEase } }}
            className={`rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-lg hover:shadow-emerald-950/5 border transition-all duration-200 ${cardClass}`}
        >
            <div className="flex items-center justify-between mb-3.5">
                <p className="text-[11px] text-emerald-950/60 font-bold uppercase tracking-widest">{label}</p>
                <div className={`w-9 h-9 rounded-xl ${iconWrap} flex items-center justify-center shrink-0`}>
                    {icon}
                </div>
            </div>
            <p className={`text-xl md:text-2xl font-extrabold tracking-tight tabular-nums ${valueColor}`}>{value}</p>
        </motion.div>
    );
}

WargaDashboard.layout = (page) => <AppLayout title="Dashboard Warga">{page}</AppLayout>;