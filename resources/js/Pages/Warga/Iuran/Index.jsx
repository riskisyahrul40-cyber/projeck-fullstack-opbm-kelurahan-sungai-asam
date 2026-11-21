import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';

export default function IuranIndex({ keluarga, tagihan_aktif, iuran, bulan, bulan_label, daftar_bulan, info_pembayaran }) {
    const { flash, errors } = usePage().props;
    const [showForm, setShowForm] = useState(false);
    const [metode, setMetode] = useState(null);
    const [selectedTagihan, setSelectedTagihan] = useState(null);

    const [filterJenis, setFilterJenis] = useState('ALL');
    const [showMonthPicker, setShowMonthPicker] = useState(false);
    
    // ⭐ State untuk Midtrans Loading
    const [isPayingMidtrans, setIsPayingMidtrans] = useState(false);

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const { data, setData, post, processing, reset } = useForm({
        metode: '',
        bukti: null,
    });

    const bulanFormat = (ym) => {
        if (!ym) return '-';
        return new Date(ym + '-01').toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
    };

    const bulanSingkat = (ym) => {
        if (!ym) return '-';
        return new Date(ym + '-01').toLocaleDateString('id-ID', {
            month: 'short',
            year: 'numeric',
        });
    };

    const statusConfig = (status) => ({
        LUNAS: {
            bg: 'bg-emerald-50',
            text: 'text-emerald-700',
            border: 'border-emerald-300',
            dot: 'bg-emerald-600',
            rowBg: 'hover:bg-emerald-50/40',
            accent: 'border-l-4 border-l-emerald-600',
            amount: 'text-emerald-700',
            label: 'LUNAS',
        },
        BELUM: {
            bg: 'bg-red-50',
            text: 'text-red-700',
            border: 'border-red-300',
            dot: 'bg-red-600',
            rowBg: 'bg-red-50/30 hover:bg-red-50/60',
            accent: 'border-l-4 border-l-red-600',
            amount: 'text-red-700',
            label: 'Belum Bayar',
        },
        DITOLAK: {
            bg: 'bg-red-100',
            text: 'text-red-800',
            border: 'border-red-300',
            dot: 'bg-red-700',
            rowBg: 'bg-red-50/40 hover:bg-red-50/70',
            accent: 'border-l-4 border-l-red-600',
            amount: 'text-red-700',
            label: 'Ditolak',
        },
        MENUNGGU_VERIFIKASI: {
            bg: 'bg-amber-50',
            text: 'text-amber-800',
            border: 'border-amber-300',
            dot: 'bg-amber-500 animate-pulse',
            rowBg: 'hover:bg-amber-50/30',
            accent: 'border-l-4 border-l-amber-500',
            amount: 'text-emerald-950',
            label: 'Menunggu Verifikasi',
        },
    }[status] || {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-300',
        dot: 'bg-red-600',
        rowBg: 'hover:bg-emerald-50/40',
        accent: 'border-l-4 border-l-emerald-950/20',
        amount: 'text-emerald-950',
        label: status,
    });

    const gantiBulan = (ym) => {
        router.get('/warga/iuran', { bulan: ym }, { preserveState: true, preserveScroll: true });
        setShowMonthPicker(false);
    };

    const pilihMetode = (m, tagihan) => {
        setMetode(m);
        setSelectedTagihan(tagihan);
        setData('metode', m);
        if (m === 'CASH' || m === 'MIDTRANS') {
            setShowForm(false);
        } else {
            setShowForm(true);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (!selectedTagihan) return;
        post(`/warga/iuran/${selectedTagihan.id}/bayar`, {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setShowForm(false);
                setMetode(null);
                setSelectedTagihan(null);
            },
        });
    };

    // ⭐ FUNGSI UNTUK MEMICU POP-UP MIDTRANS ⭐
    const handlePaymentMidtrans = async (tagihanId) => {
        setIsPayingMidtrans(true);
        try {
            const response = await fetch('/midtrans/create-transaction', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: JSON.stringify({ iuran_id: tagihanId })
            });

            const resData = await response.json();

            if (resData.status === 'success' && resData.snap_token) {
                // Panggil Snap Pop-up
                window.snap.pay(resData.snap_token, {
                    onSuccess: function () {
                        alert("Pembayaran Berhasil!");
                        // ⭐ PERBAIKAN: Beri jeda 2 detik agar Webhook Laravel selesai memproses database
                        setTimeout(() => {
                            router.reload({ only: ['tagihan_aktif', 'iuran'] });
                        }, 2000); 
                    },
                    onPending: function () {
                        alert("Menunggu pembayaran Anda!");
                        setTimeout(() => {
                            router.reload({ only: ['tagihan_aktif', 'iuran'] });
                        }, 2000);
                    },
                    onError: function () {
                        alert("Pembayaran Gagal!");
                    },
                    onClose: function () {
                        alert('Anda menutup popup tanpa menyelesaikan pembayaran');
                    }
                });
            } else {
                alert("Gagal mendapatkan token pembayaran: " + (resData.message || 'Unknown error'));
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan sistem saat menghubungi Midtrans.");
        } finally {
            setIsPayingMidtrans(false);
        }
    };

    const jenisList = {
        ALL: { label: 'Semua' },
        IURAN_SAMPAH: { label: 'Iuran Sampah' },
        SUMBANGAN: { label: 'Sumbangan' },
        DENDA: { label: 'Denda' },
        KEGIATAN_RT: { label: 'Kegiatan RT' },
        KEBERSIHAN: { label: 'Kebersihan' },
    };

    const filteredTagihanAktif = useMemo(() => {
        if (filterJenis === 'ALL') return tagihan_aktif;
        return tagihan_aktif.filter((t) => t.jenis === filterJenis);
    }, [tagihan_aktif, filterJenis]);

    const filteredRiwayat = useMemo(() => {
        if (filterJenis === 'ALL') return iuran;
        return iuran.filter((i) => i.jenis === filterJenis);
    }, [iuran, filterJenis]);

    const totalTagihanAktif = filteredTagihanAktif.reduce((sum, t) => sum + t.jumlah, 0);
    const hasTagihanAktif = filteredTagihanAktif.length > 0;

    const allMonths = useMemo(() => {
        const year = bulan ? new Date(bulan).getFullYear() : new Date().getFullYear();
        return Array.from({ length: 12 }, (_, i) => {
            const m = String(i + 1).padStart(2, '0');
            return `${year}-${m}`;
        });
    }, [bulan]);

    const appleEase = [0.16, 1, 0.3, 1];

    const fadeUpApple = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.7, ease: appleEase },
        },
    };

    return (
        <>
            <Head title="Pembayaran Saya" />

            <div className="space-y-8 max-w-7xl mx-auto pb-14 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">

                {/* ═══ NOTIFIKASI FLASH MESSAGE ═══ */}
                <AnimatePresence>
                    {flash?.success && (
                        <motion.div
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.4, ease: appleEase }}
                            className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-5 py-4 rounded-2xl shadow-xs flex items-center gap-3.5"
                        >
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Berhasil</p>
                                <p className="text-sm font-semibold mt-0.5 text-emerald-950">{flash.success}</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {errors.error && (
                    <motion.div
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: appleEase }}
                        className="bg-red-50 border border-red-300 text-red-900 px-5 py-4 rounded-2xl shadow-xs flex items-center gap-3.5"
                    >
                        <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                            !
                        </div>
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-red-700">Perhatian</p>
                            <p className="text-sm font-medium mt-0.5 text-red-900">{errors.error}</p>
                        </div>
                    </motion.div>
                )}

                {/* ═══ HERO CARD ═══ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, ease: appleEase }}
                    className="relative overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl shadow-emerald-950/15 border border-white/10 text-white"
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

                    <div className="relative p-7 md:p-10 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5 mb-4">
                                <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs text-emerald-200 uppercase tracking-widest font-bold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Pembayaran Saya
                                </span>

                                {hasTagihanAktif ? (
                                    <span className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                        <span className="w-2 h-2 rounded-full bg-white" />
                                        Belum Bayar
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                        <span className="w-2 h-2 rounded-full bg-white" />
                                        Sudah Bayar / Lunas
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-[-0.025em] truncate leading-tight">
                                {keluarga.tipe_keluarga === 'RUMAH_KOS' ? 'Rumah Kos ' : 'Keluarga '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-200">
                                    {keluarga.nama_kk}
                                </span>
                            </h1>
                            <p className="text-xs md:text-sm text-white/80 mt-2 font-normal">
                                Periode Tagihan: <span className="text-white font-semibold">{bulan_label}</span>
                            </p>
                        </div>

                        <div
                            className={`backdrop-blur-2xl rounded-3xl p-6 border min-w-[240px] shadow-xl ${
                                hasTagihanAktif
                                    ? 'bg-red-950/75 border-red-400/35'
                                    : 'bg-emerald-900/60 border-emerald-400/30'
                            }`}
                        >
                            <p
                                className={`text-[11px] uppercase tracking-widest font-bold mb-1.5 ${
                                    hasTagihanAktif ? 'text-red-300' : 'text-emerald-300'
                                }`}
                            >
                                {hasTagihanAktif ? 'Tagihan Belum Bayar' : 'Tagihan Aktif'}
                            </p>
                            <p className="text-2xl md:text-3xl font-extrabold text-white tracking-tight tabular-nums">
                                {rupiah(totalTagihanAktif)}
                            </p>
                            <p className="text-xs text-white/80 mt-1.5 font-medium">
                                {hasTagihanAktif
                                    ? `${filteredTagihanAktif.length} tagihan belum selesai`
                                    : 'Tidak ada tagihan belum bayar'}
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* ═══ BULAN SELECTOR & FILTER JENIS ═══ */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeUpApple}
                    className="space-y-4"
                >
                    <div className="bg-white rounded-[2rem] shadow-xs border border-emerald-950/10 p-6 md:p-7">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="min-w-0 flex items-center gap-3.5">
                                <span className="w-1.5 h-10 bg-emerald-600 rounded-full shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-[11px] text-emerald-600 uppercase tracking-widest font-bold">
                                        Bulan Tagihan
                                    </p>
                                    <p className="text-lg md:text-xl font-extrabold text-emerald-950 truncate mt-0.5">
                                        {bulan_label}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowMonthPicker(!showMonthPicker)}
                                className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all duration-300 cursor-pointer ${
                                    showMonthPicker
                                        ? 'bg-emerald-950 text-white hover:bg-emerald-950/90'
                                        : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-950/15'
                                }`}
                            >
                                {showMonthPicker ? 'Tutup Pilihan Bulan' : 'Pilih Bulan'}
                            </button>
                        </div>

                        <AnimatePresence>
                            {showMonthPicker && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.35, ease: appleEase }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-6 pt-5 border-t border-emerald-950/10">
                                        <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest mb-3.5">
                                            Pilih Bulan (Januari - Desember)
                                        </p>
                                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                                            {allMonths.map((ym) => {
                                                const isActive = bulan === ym;
                                                return (
                                                    <button
                                                        key={ym}
                                                        onClick={() => gantiBulan(ym)}
                                                        className={`px-3.5 py-2.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                                                            isActive
                                                                ? 'bg-emerald-600 text-white shadow-xs'
                                                                : 'bg-emerald-50/70 text-emerald-950 hover:bg-emerald-100/80 border border-emerald-950/10'
                                                        }`}
                                                    >
                                                        {bulanSingkat(ym)}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {!showMonthPicker && (
                            <div className="mt-5 pt-5 border-t border-emerald-950/10">
                                <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest mb-3">
                                    Akses Cepat
                                </p>
                                <div
                                    className="flex overflow-x-auto gap-2 pb-1 -mx-1 px-1"
                                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                >
                                    {daftar_bulan.slice(0, 6).map((ym) => (
                                        <button
                                            key={ym}
                                            onClick={() => gantiBulan(ym)}
                                            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                                bulan === ym
                                                    ? 'bg-emerald-600 text-white shadow-xs'
                                                    : 'bg-emerald-50/70 text-emerald-950/80 hover:bg-emerald-100/80 hover:text-emerald-950 border border-emerald-950/10'
                                            }`}
                                        >
                                            {bulanFormat(ym)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* FILTER KATEGORI */}
                    <div
                        className="flex overflow-x-auto gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {Object.entries(jenisList).map(([key, cfg]) => (
                            <button
                                key={key}
                                onClick={() => setFilterJenis(key)}
                                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                    filterJenis === key
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-white text-emerald-950/75 hover:bg-emerald-50 hover:text-emerald-950 border border-emerald-950/10'
                                }`}
                            >
                                {cfg.label}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* ═══ TAGIHAN AKTIF (BELUM BAYAR = MERAH) ═══ */}
                {filteredTagihanAktif.length > 0 ? (
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        variants={fadeUpApple}
                        className="bg-white rounded-[2rem] shadow-xs border border-red-200 overflow-hidden"
                    >
                        <div className="bg-red-50/70 border-b border-red-200 px-6 md:px-8 py-6">
                            <div className="flex items-center justify-between gap-3 flex-wrap">
                                <div className="min-w-0">
                                    <span className="inline-flex items-center gap-1.5 text-xs text-red-700 uppercase tracking-widest font-bold">
                                        <span className="w-2 h-2 rounded-full bg-red-600" />
                                        Tagihan Belum Bayar
                                    </span>
                                    <p className="text-xs text-red-900/75 mt-1 font-medium">
                                        {filteredTagihanAktif.length} tagihan · {bulan_label}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] text-red-700 uppercase tracking-widest font-bold">
                                        Total Belum Bayar
                                    </p>
                                    <p className="text-xl md:text-2xl font-extrabold text-red-700 mt-0.5 tabular-nums">
                                        {rupiah(totalTagihanAktif)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 md:p-8 space-y-5">
                            {/* Banner Peringatan Jatuh Tempo (Merah) */}
                            <div className="bg-red-50 border border-red-200 text-red-900 rounded-2xl p-4 md:p-5 flex items-start gap-3.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-600 mt-1.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-red-700">
                                        Peringatan Jatuh Tempo
                                    </p>
                                    <p className="text-xs md:text-sm text-red-900/85 mt-1 leading-relaxed font-normal">
                                        Harap selesaikan pembayaran sebelum tanggal 10 setiap bulannya untuk menghindari denda keterlambatan.
                                    </p>
                                </div>
                            </div>

                            {filteredTagihanAktif.map((tagihan) => (
                                <TagihanCard
                                    key={tagihan.id}
                                    tagihan={tagihan}
                                    metode={selectedTagihan?.id === tagihan.id ? metode : null}
                                    onPilihMetode={(m) => pilihMetode(m, tagihan)}
                                    infoPembayaran={info_pembayaran}
                                    showForm={showForm && selectedTagihan?.id === tagihan.id}
                                    formData={data}
                                    setFormData={setData}
                                    submit={submit}
                                    processing={processing}
                                    errors={errors}
                                    appleEase={appleEase}
                                    onMidtransPay={() => handlePaymentMidtrans(tagihan.id)}
                                    isPayingMidtrans={isPayingMidtrans}
                                />
                            ))}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUpApple}
                        className="bg-emerald-50/50 rounded-[2rem] shadow-xs p-10 md:p-14 text-center border border-emerald-200"
                    >
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-emerald-300 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-3">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            Sudah Bayar / Lunas
                        </span>
                        <h3 className="text-xl font-extrabold text-emerald-950 tracking-tight">Tidak Ada Tagihan Belum Bayar</h3>
                        <p className="text-sm text-emerald-950/70 mt-1.5 max-w-md mx-auto leading-relaxed">
                            {filterJenis === 'ALL'
                                ? `Semua pembayaran ${bulan_label} sudah lunas. Terima kasih atas partisipasi Anda.`
                                : `Tidak ada tagihan belum bayar untuk kategori ${jenisList[filterJenis].label} di bulan ini.`}
                        </p>
                    </motion.div>
                )}

                {/* ═══ RIWAYAT BULAN INI ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] shadow-xs overflow-hidden border border-emerald-950/10"
                >
                    <div className="px-6 md:px-8 py-6 border-b border-emerald-950/10 bg-emerald-50/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                Riwayat Pembayaran
                            </h2>
                            <p className="text-xs text-emerald-950/65 mt-0.5 font-medium">
                                {filteredRiwayat.length} transaksi · {bulan_label}{' '}
                                {filterJenis !== 'ALL' && `· ${jenisList[filterJenis].label}`}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                                Hijau = Sudah Bayar
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-700 bg-red-50 border border-red-300 px-3 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-red-600" />
                                Merah = Belum Bayar
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px]">
                            <thead className="bg-emerald-50/60 border-b border-emerald-950/10">
                                <tr>
                                    <th className="text-left px-6 md:px-8 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Jenis
                                    </th>
                                    <th className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Jumlah
                                    </th>
                                    <th className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Metode
                                    </th>
                                    <th className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Status
                                    </th>
                                    <th className="text-left px-6 py-4 text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest">
                                        Waktu Bayar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-950/10">
                                {filteredRiwayat.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12 text-emerald-950/60 text-sm font-medium">
                                            Belum ada riwayat pembayaran{' '}
                                            {filterJenis !== 'ALL' && `untuk kategori ${jenisList[filterJenis].label}`} di bulan ini.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRiwayat.map((item) => {
                                        const sc = statusConfig(item.status);
                                        return (
                                            <tr key={item.id} className={`transition-colors ${sc.rowBg}`}>
                                                <td className={`px-6 md:px-8 py-4 ${sc.accent}`}>
                                                    <p className="font-bold text-emerald-950 text-sm">{item.nama_lengkap}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className={`font-extrabold whitespace-nowrap tabular-nums ${sc.amount}`}>
                                                        {rupiah(item.jumlah)}
                                                    </p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs text-emerald-950 font-bold uppercase tracking-wider bg-white border border-emerald-950/10 px-3 py-1 rounded-full">
                                                        {item.metode || '-'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-bold border whitespace-nowrap ${sc.bg} ${sc.text} ${sc.border}`}
                                                    >
                                                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                        {sc.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-emerald-950/75 whitespace-nowrap tabular-nums">
                                                        {item.tgl_bayar || '-'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* ═══ BANTUAN ═══ */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={fadeUpApple}
                    className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xs border border-emerald-950/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="w-1.5 h-11 bg-emerald-600 rounded-full shrink-0" />
                        <div>
                            <p className="font-extrabold text-emerald-950 text-base md:text-lg tracking-tight">
                                Butuh Bantuan?
                            </p>
                            <p className="text-xs md:text-sm text-emerald-950/70 mt-0.5">
                                Jika Anda mengalami kendala pembayaran, hubungi Bendahara RT secara langsung.
                            </p>
                        </div>
                    </div>
                    <a
                        href="https://wa.me/6282111111111"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full md:w-auto px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-bold shadow-md shadow-emerald-950/15 transition-all duration-300 text-center"
                    >
                        Hubungi Bendahara
                    </a>
                </motion.div>

            </div>
        </>
    );
}

// ⭐ KOMPONEN TAGIHAN CARD (Hanya Menampilkan Cash & Midtrans) ⭐
function TagihanCard({
    tagihan,
    metode,
    onPilihMetode,
    infoPembayaran,
    showForm,
    formData,
    setFormData,
    submit,
    processing,
    errors,
    appleEase,
    onMidtransPay,
    isPayingMidtrans,
}) {
    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    return (
        <div className="border border-red-200 rounded-3xl p-5 md:p-7 bg-red-50/25 shadow-xs">
            <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-red-200/80">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-emerald-700 bg-white border border-emerald-950/10 px-3 py-1 rounded-full">
                            {tagihan.bulan_label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-red-700 bg-red-50 border border-red-300 px-2.5 py-1 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            Belum Bayar
                        </span>
                    </div>
                    <p className="font-extrabold text-emerald-950 text-base md:text-lg truncate">
                        {tagihan.nama_lengkap}
                    </p>
                </div>
                <div className="text-right flex-shrink-0">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-red-700">Nominal</p>
                    <p className="text-xl md:text-2xl font-extrabold text-red-700 whitespace-nowrap tabular-nums">
                        {rupiah(tagihan.jumlah)}
                    </p>
                </div>
            </div>

            {tagihan.keterangan && (
                <p className="text-xs text-emerald-950/80 mb-5 bg-white p-4 rounded-2xl border border-emerald-950/10 leading-relaxed">
                    <span className="font-bold text-emerald-950 not-italic">Catatan: </span>
                    <span className="italic">{tagihan.keterangan}</span>
                </p>
            )}

            {tagihan.status === 'MENUNGGU_VERIFIKASI' && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse mt-1.5 shrink-0" />
                    <div>
                        <p className="text-sm text-amber-900 font-bold">Menunggu Verifikasi Bendahara RT</p>
                        <p className="text-xs text-amber-800/80 mt-0.5">
                            Bukti pembayaran Anda sedang dalam proses pengecekan.
                        </p>
                    </div>
                </div>
            )}

            {tagihan.status === 'DITOLAK' && (
                <div className="bg-red-50 border border-red-300 text-red-900 rounded-2xl p-4 mb-4 flex items-start gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 mt-1.5 shrink-0" />
                    <div>
                        <p className="text-sm text-red-800 font-bold">Bukti Pembayaran Ditolak</p>
                        {tagihan.catatan_verifikasi && (
                            <p className="text-xs text-red-700 mt-1">Alasan: {tagihan.catatan_verifikasi}</p>
                        )}
                    </div>
                </div>
            )}

            {tagihan.status === 'BELUM' && (
                <>
                    <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-widest mb-3">
                        Pilih Metode Pembayaran
                    </p>

                    {/* ⭐ GRID METODE (Hanya Cash & Midtrans) ⭐ */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        {/* Opsi Midtrans */}
                        <MetodeButton
                            badge="OTOMATIS"
                            title="Midtrans"
                            desc="Bayar instan (QRIS, VA, dll)"
                            active={metode === 'MIDTRANS'}
                            onClick={() => onPilihMetode('MIDTRANS')}
                            badgeStyle="bg-blue-600 text-white"
                        />
                    
                        {/* Opsi Cash */}
                        {infoPembayaran.metode_cash_aktif && (
                            <MetodeButton
                                badge="TUNAI"
                                title="Cash"
                                desc="Bayar langsung ke Bendahara"
                                active={metode === 'CASH'}
                                onClick={() => onPilihMetode('CASH')}
                                badgeStyle="bg-emerald-600 text-white"
                            />
                        )}
                    </div>

                    <AnimatePresence mode="wait">
                        {/* ⭐ KONTEN JIKA MEMILIH MIDTRANS ⭐ */}
                        {metode === 'MIDTRANS' && (
                            <motion.div
                                key="midtrans-info"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.3, ease: appleEase }}
                                className="bg-blue-50 border border-blue-200 rounded-2xl p-4 md:p-5 text-center"
                            >
                                <p className="text-sm text-blue-900 font-medium leading-relaxed mb-4">
                                    Anda akan diarahkan ke halaman pembayaran aman Midtrans. Mendukung berbagai metode seperti QRIS, Virtual Account, dan E-Wallet secara otomatis.
                                </p>
                                <button
                                    type="button"
                                    onClick={onMidtransPay}
                                    disabled={isPayingMidtrans}
                                    className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-full font-bold text-sm shadow-md transition-all"
                                >
                                    {isPayingMidtrans ? 'Membuka Pembayaran...' : 'Bayar Sekarang via Midtrans'}
                                </button>
                            </motion.div>
                        )}

                        {/* Konten Metode Cash */}
                        {metode === 'CASH' && (
                            <motion.div
                                key="cash-info"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.3, ease: appleEase }}
                                className="bg-white border border-emerald-950/10 rounded-2xl p-4 md:p-5"
                            >
                                <p className="text-sm text-emerald-950 font-medium leading-relaxed">
                                    Silakan bayar tunai langsung ke Bendahara RT. Setelah pembayaran diterima, Bendahara akan memperbarui status tagihan Anda di sistem.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
        </div>
    );
}

function MetodeButton({ badge, title, desc, active, onClick, badgeStyle }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
                active
                    ? 'border-emerald-600 bg-white shadow-md shadow-emerald-950/5'
                    : 'border-emerald-950/10 bg-white/80 hover:bg-white hover:border-emerald-600/40'
            }`}
        >
            <div className="flex items-center justify-between mb-2.5">
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${badgeStyle}`}>
                    {badge}
                </span>
                {active && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                        Dipilih
                    </span>
                )}
            </div>
            <p className="font-bold text-emerald-950 text-sm">{title}</p>
            <p className="text-xs text-emerald-950/65 mt-0.5">{desc}</p>
        </button>
    );
}

IuranIndex.layout = (page) => <AppLayout title="Pembayaran Saya">{page}</AppLayout>;