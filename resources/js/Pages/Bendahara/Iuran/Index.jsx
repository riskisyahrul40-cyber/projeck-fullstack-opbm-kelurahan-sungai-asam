import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';

export default function IuranIndex({
    iuran = [],
    semua_warga = [],
    bulan,
    bulan_label,
    filter_jenis,
}) {
    const { flash } = usePage().props;

    const [activeTab, setActiveTab] = useState('tagihan');
    const [selectedTagihan, setSelectedTagihan] = useState(null);
    const [editPaymentData, setEditPaymentData] = useState(null);
    const [selectedBayar, setSelectedBayar] = useState(null);

    // State untuk Multi Bulan & Kalender
    const [multiPayData, setMultiPayData] = useState(null);
    const [selectedMonths, setSelectedMonths] = useState([]);

    const [searchWarga, setSearchWarga] = useState('');
    const [filterStatusWarga, setFilterStatusWarga] = useState('ALL');
    const [filterTipeWarga, setFilterTipeWarga] = useState('ALL'); // ALL | KK | KOS | USAHA

    const verifForm = useForm({ action: 'APPROVE', catatan: '' });
    const editForm = useForm({
        keluarga_id: '',
        bulan: bulan,
        jumlah: '',
        status: 'BELUM',
        metode: '',
        jenis: 'IURAN_SAMPAH',
        judul: 'Iuran Sampah',
        tgl_bayar: '', // Ditambahkan
    });
    const bayarForm = useForm({
        keluarga_id: '',
        bulan: bulan,
        jumlah: '',
        status: 'LUNAS',
        metode: 'CASH',
        jenis: '',
        judul: '',
        tgl_bayar: '', // Ditambahkan
    });

    const multiPayForm = useForm({
        keluarga_id: '',
        jumlah: '',
        metode: 'CASH',
        bulan: [],
        tgl_bayar: '', // Ditambahkan
    });

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    // Helper untuk format tanggal dari backend
    const formatTgl = (dateStr) => {
        if (!dateStr) return '-';
        if (String(dateStr).includes('/')) return dateStr; // Jika sudah diformat backend
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return dateStr;
            return d.toLocaleString('id-ID', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            }).replace(/\./g, ':');
        } catch (e) {
            return dateStr;
        }
    };

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/storage/')) return url;
        if (url.startsWith('storage/')) return `/${url}`;
        return `/storage/${url}`;
    };

    const getKategoriTipe = (kk) => {
        const raw = String(kk?.tipe || kk?.tipe_keluarga || '').toUpperCase().trim();
        if (raw.includes('USAHA') || raw.includes('UMKM') || raw.includes('TOKO') || raw.includes('WARUNG')) {
            return 'USAHA';
        }
        if (raw.includes('KOS')) {
            return 'KOS';
        }
        return 'KK';
    };

    const handleMonthChange = (e) => {
        router.get('/bendahara/iuran', { jenis: filter_jenis, bulan: e.target.value }, { preserveState: true, replace: true });
    };

    const handleFilterChange = (jenis) => {
        router.get('/bendahara/iuran', { jenis: jenis, bulan: bulan }, { preserveState: true, replace: true });
    };

    const openVerifikasiModal = (tagihan) => {
        verifForm.setData({ action: 'APPROVE', catatan: '' });
        verifForm.clearErrors();
        setSelectedTagihan(tagihan);
    };

    const submitVerifikasi = (e) => {
        e.preventDefault();
        verifForm.post(`/bendahara/iuran/${selectedTagihan.id}/verifikasi`, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedTagihan(null);
                verifForm.reset();
            },
        });
    };

    const openEditModal = (data) => {
        setEditPaymentData(data);
        editForm.setData({
            keluarga_id: data.keluarga_id || data.id,
            bulan: bulan,
            jumlah: data.jumlah,
            status: data.status === 'BELUM_BAYAR' ? 'BELUM' : data.status,
            metode: data.metode || '',
            jenis: data.jenis || 'IURAN_SAMPAH',
            judul: data.judul || 'Iuran Sampah',
            // Ambil raw date jika ada, atau set waktu sekarang jika statusnya LUNAS
            tgl_bayar: data.tgl_bayar_raw || data.tgl_bayar || (data.status === 'LUNAS' ? new Date().toISOString().slice(0, 16) : ''),
        });
    };

    const submitEditPayment = (e) => {
        e.preventDefault();
        editForm.post('/bendahara/iuran/update-payment', {
            preserveScroll: true,
            onSuccess: () => {
                setEditPaymentData(null);
                editForm.reset();
            },
        });
    };

    const handleBayarCash = (kk) => {
        if (confirm(`Catat pembayaran CASH ${rupiah(kk.jumlah)} untuk ${kk.nama_kk}?`)) {
            router.post(
                '/bendahara/iuran/cash',
                { 
                    keluarga_id: kk.id, 
                    jumlah: kk.jumlah, 
                    bulan: bulan, 
                    metode: 'CASH',
                    tgl_bayar: new Date().toISOString() // Kirim tanggal hari ini
                },
                { preserveScroll: true }
            );
        }
    };

    const openBayarModal = (tagihan) => {
        setSelectedBayar(tagihan);
        bayarForm.setData({
            keluarga_id: tagihan.keluarga_id,
            bulan: bulan,
            jumlah: tagihan.jumlah,
            status: 'LUNAS',
            metode: 'CASH',
            jenis: tagihan.jenis,
            judul: tagihan.judul,
            tgl_bayar: new Date().toISOString().slice(0, 16), // Set waktu saat ini
        });
    };

    const submitBayar = (e) => {
        e.preventDefault();
        bayarForm.post('/bendahara/iuran/update-payment', {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedBayar(null);
                bayarForm.reset();
            },
        });
    };

    const openMultiPayModal = (kk) => {
        setMultiPayData(kk);
        setSelectedMonths([bulan]);
        multiPayForm.setData({
            keluarga_id: kk.id,
            jumlah: kk.jumlah,
            metode: 'CASH',
            bulan: [bulan],
            tgl_bayar: new Date().toISOString(), // Set waktu saat ini
        });
    };

    const toggleMonth = (monthStr) => {
        const newMonths = selectedMonths.includes(monthStr)
            ? selectedMonths.filter((m) => m !== monthStr)
            : [...selectedMonths, monthStr];
        setSelectedMonths(newMonths);
        multiPayForm.setData('bulan', newMonths);
    };

    const submitMultiPay = (e) => {
        e.preventDefault();
        if (selectedMonths.length === 0) {
            alert('Pilih minimal satu bulan!');
            return;
        }
        multiPayForm.post('/bendahara/iuran/cash', {
            preserveScroll: true,
            onSuccess: () => {
                setMultiPayData(null);
                setSelectedMonths([]);
            },
        });
    };

    const availableMonths = useMemo(() => {
        if (!bulan) return [];
        const baseDate = new Date(`${bulan}-01T00:00:00`);
        if (Number.isNaN(baseDate.getTime())) return [];
        const months = [];
        for (let i = 0; i < 12; i++) {
            const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, 1);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            months.push({
                value: `${yyyy}-${mm}`,
                label: d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
            });
        }
        return months;
    }, [bulan]);

    const filteredSemuaWarga = useMemo(() => {
        const searchLower = searchWarga.trim().toLowerCase();
        return semua_warga.filter((kk) => {
            const namaKk = String(kk.nama_kk || '').toLowerCase();
            const nikKk = String(kk.nik_kk || '');
            const matchSearch =
                !searchLower ||
                namaKk.includes(searchLower) ||
                nikKk.includes(searchLower) ||
                (Array.isArray(kk.anggota) &&
                    kk.anggota.some(
                        (a) =>
                            String(a.nama || '').toLowerCase().includes(searchLower) ||
                            String(a.nik || '').includes(searchLower)
                    ));

            let matchStatus = true;
            if (filterStatusWarga === 'LUNAS') matchStatus = kk.status === 'LUNAS';
            if (filterStatusWarga === 'BELUM') {
                matchStatus = kk.status === 'BELUM' || kk.status === 'BELUM_BAYAR';
            }
            if (filterStatusWarga === 'MENUNGGU') {
                matchStatus = kk.status === 'MENUNGGU_VERIFIKASI';
            }

            const matchTipe =
                filterTipeWarga === 'ALL' || getKategoriTipe(kk) === filterTipeWarga;

            return matchSearch && matchStatus && matchTipe;
        });
    }, [semua_warga, searchWarga, filterStatusWarga, filterTipeWarga]);

    const renderStatusBadge = (status) => {
        if (status === 'LUNAS') {
            return (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Lunas
                </span>
            );
        }
        if (status === 'MENUNGGU_VERIFIKASI') {
            return (
                <span className="inline-flex items-center gap-1.5 text-emerald-950 font-bold text-xs bg-emerald-50/75 border border-emerald-950/15 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-950/60" />
                    Menunggu
                </span>
            );
        }
        if (status === 'DITOLAK') {
            return (
                <span className="inline-flex items-center gap-1.5 text-rose-900 font-bold text-xs bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                    Ditolak
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 text-rose-900 font-bold text-xs bg-rose-50/75 border border-rose-200 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-800" />
                Belum Bayar
            </span>
        );
    };

    return (
        <>
            <Head title="Iuran & Tagihan RT" />
            <div className="space-y-6 max-w-7xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {flash?.success && (
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-950 font-bold text-sm flex items-center gap-3 shadow-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* ═══ HERO CARD ═══ */}
                <div className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white p-6 md:p-8 border border-white/10 shadow-xl shadow-emerald-950/15">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Kelola Iuran RT • {bulan_label || 'Periode Aktif'}
                            </span>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
                                Iuran &amp; <span className="text-emerald-300">Tagihan</span>
                            </h1>
                            <p className="text-sm text-white/80 font-medium">
                                Pantau tagihan warga, konfirmasi pembayaran, dan catat setoran bulanan.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                            <div className="bg-white/10 px-3.5 py-2 rounded-full border border-white/15 flex items-center gap-2">
                                <span className="text-xs font-bold text-emerald-200">Periode:</span>
                                <input
                                    type="month"
                                    value={bulan || ''}
                                    onChange={handleMonthChange}
                                    className="bg-transparent text-white font-bold text-xs md:text-sm outline-none cursor-pointer w-full sm:w-auto"
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => router.visit('/bendahara/iuran/create')}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-full font-bold shadow-md transition-colors text-xs md:text-sm whitespace-nowrap cursor-pointer"
                            >
                                + Buat Tagihan Manual
                            </button>
                        </div>
                    </div>
                </div>

                {/* ═══ TABS NAVIGATION ═══ */}
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('tagihan')}
                        className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm transition-colors cursor-pointer ${
                            activeTab === 'tagihan'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white text-emerald-950/75 border border-emerald-950/15 hover:bg-emerald-50'
                        }`}
                    >
                        Semua Tagihan ({iuran.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('semua_warga')}
                        className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm transition-colors cursor-pointer ${
                            activeTab === 'semua_warga'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white text-emerald-950/75 border border-emerald-950/15 hover:bg-emerald-50'
                        }`}
                    >
                        Data Semua Warga ({semua_warga.length})
                    </button>
                </div>

                {/* ═══ TAB 1: SEMUA TAGIHAN ═══ */}
                {activeTab === 'tagihan' && (
                    <div className="space-y-6">
                        <div className="bg-white p-4 md:p-5 rounded-3xl shadow-xs border border-emerald-950/10 flex flex-col gap-3">
                            <span className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider">
                                Filter Jenis Iuran
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { id: 'ALL', label: 'Semua' },
                                    { id: 'IURAN_SAMPAH', label: 'Sampah' },
                                    { id: 'SUMBANGAN', label: 'Sumbangan' },
                                    { id: 'KEGIATAN_RT', label: 'Kegiatan RT' },
                                    { id: 'KEBERSIHAN', label: 'Kebersihan' },
                                    { id: 'DENDA', label: 'Denda' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleFilterChange(item.id)}
                                        className={`px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                            filter_jenis === item.id
                                                ? 'bg-emerald-600 text-white shadow-xs'
                                                : 'bg-emerald-50/50 text-emerald-950/75 hover:bg-emerald-100 border border-emerald-950/10'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h2 className="text-base font-extrabold text-emerald-950">Daftar Tagihan Warga</h2>
                                <span className="text-xs font-bold text-emerald-950/60">{bulan_label}</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm min-w-[800px] text-left">
                                    <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                        <tr>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Nama Warga / KK
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Jenis Iuran
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Jumlah
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-right">
                                                Tgl Bayar
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-emerald-950/10">
                                        {iuran.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="text-center py-10 text-emerald-950/60 font-medium">
                                                    Belum ada tagihan untuk periode dan filter ini.
                                                </td>
                                            </tr>
                                        ) : (
                                            iuran.map((item) => {
                                                const isUnpaid =
                                                    item.status === 'BELUM' ||
                                                    item.status === 'BELUM_BAYAR' ||
                                                    item.status === 'DITOLAK';
                                                return (
                                                    <tr
                                                        key={item.id}
                                                        className={`transition-colors ${
                                                            isUnpaid
                                                                ? 'bg-rose-50/35 hover:bg-rose-50/65'
                                                                : 'hover:bg-emerald-50/35'
                                                        }`}
                                                    >
                                                        <td className="px-6 py-4">
                                                            <p className="font-bold text-emerald-950">{item.nama_kk}</p>
                                                            <p className="text-xs text-emerald-950/60 font-mono mt-0.5 tabular-nums">
                                                                {item.nik_kk}
                                                            </p>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <p className="font-bold text-emerald-950">
                                                                {item.nama_lengkap}
                                                            </p>
                                                            <p className="text-xs text-emerald-950/60">{item.bulan_label}</p>
                                                        </td>
                                                        <td
                                                            className={`px-6 py-4 font-extrabold font-mono tabular-nums ${
                                                                item.status === 'LUNAS'
                                                                    ? 'text-emerald-700'
                                                                    : isUnpaid
                                                                    ? 'text-rose-900'
                                                                    : 'text-emerald-950'
                                                            }`}
                                                        >
                                                            {rupiah(item.jumlah)}
                                                        </td>
                                                        <td className="px-6 py-4">{renderStatusBadge(item.status)}</td>
                                                        <td className="px-6 py-4 text-right text-emerald-950/75 font-medium tabular-nums">
                                                            {/* Perbaikan: Jika tgl_bayar kosong tapi lunas, pakai updated_at */}
                                                            {item.status === 'LUNAS' ? formatTgl(item.tgl_bayar || item.updated_at) : '-'}
                                                        </td>
                                                        <td className="px-6 py-4 text-center space-x-1.5 whitespace-nowrap">
                                                            {item.status === 'MENUNGGU_VERIFIKASI' && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openVerifikasiModal(item)}
                                                                        className="bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
                                                                    >
                                                                        Verifikasi
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openEditModal(item)}
                                                                        className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                </>
                                                            )}
                                                            {(item.status === 'BELUM' ||
                                                                item.status === 'BELUM_BAYAR') && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openBayarModal(item)}
                                                                        className="bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
                                                                    >
                                                                        Bayar
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openEditModal(item)}
                                                                        className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                </>
                                                            )}
                                                            {item.status === 'LUNAS' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(item)}
                                                                    className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                                >
                                                                    Edit / Batal
                                                                </button>
                                                            )}
                                                            {item.status === 'DITOLAK' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(item)}
                                                                    className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                                >
                                                                    Edit
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB 2: DATA SEMUA WARGA ═══ */}
                {activeTab === 'semua_warga' && (
                    <div className="space-y-4">
                        <div className="bg-white p-4 md:p-5 rounded-3xl shadow-xs border border-emerald-950/10 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                            <input
                                type="text"
                                value={searchWarga}
                                onChange={(e) => setSearchWarga(e.target.value)}
                                placeholder="Cari Nama KK, NIK, atau Nama Anggota Keluarga..."
                                className="flex-1 px-4 py-2.5 border border-emerald-950/15 rounded-2xl focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white transition-colors text-sm font-medium text-emerald-950"
                            />

                            <div className="inline-flex rounded-full bg-emerald-50/60 p-1 border border-emerald-950/10 self-start lg:self-auto flex-wrap">
                                {[
                                    { key: 'ALL', label: 'Semua Tipe' },
                                    { key: 'KK', label: 'KK' },
                                    { key: 'KOS', label: 'Kos' },
                                    { key: 'USAHA', label: 'Usaha' },
                                ].map((t) => (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => setFilterTipeWarga(t.key)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                            filterTipeWarga === t.key
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-emerald-950/75 hover:text-emerald-950'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            <select
                                value={filterStatusWarga}
                                onChange={(e) => setFilterStatusWarga(e.target.value)}
                                className="border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-xs md:text-sm font-bold focus:border-emerald-600 outline-none bg-emerald-50/30 focus:bg-white text-emerald-950 lg:w-52 cursor-pointer"
                            >
                                <option value="ALL">Semua Status</option>
                                <option value="LUNAS">Sudah Lunas</option>
                                <option value="BELUM">Belum Bayar</option>
                                <option value="MENUNGGU">Menunggu Verifikasi</option>
                            </select>
                        </div>

                        <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-emerald-950/10 flex justify-between items-center bg-emerald-50/40">
                                <h2 className="font-extrabold text-emerald-950 text-base">Daftar Warga</h2>
                                <p className="text-xs font-semibold text-emerald-950/60 tabular-nums">
                                    Menampilkan {filteredSemuaWarga.length} dari {semua_warga.length} KK
                                </p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm min-w-[700px] text-left">
                                    <thead className="bg-white border-b border-emerald-950/10 text-emerald-950/60">
                                        <tr>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Nama KK / Usaha
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider">
                                                Tipe
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-right">
                                                Nominal Wajib
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-center">
                                                Status
                                            </th>
                                            <th className="px-6 py-3.5 font-bold uppercase text-[11px] tracking-wider text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-emerald-950/10">
                                        {filteredSemuaWarga.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-8 text-emerald-950/60 font-medium">
                                                    Tidak ada data warga yang cocok dengan pencarian.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredSemuaWarga.map((kk) => {
                                                const kat = getKategoriTipe(kk);
                                                const badgeLabel =
                                                    kk.tipe ||
                                                    (kat === 'USAHA'
                                                        ? 'Usaha'
                                                        : kat === 'KOS'
                                                        ? 'Kos'
                                                        : 'Biasa');
                                                return (
                                                    <tr
                                                        key={kk.id}
                                                        className="hover:bg-emerald-50/35 transition-colors"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <p className="font-bold text-emerald-950">{kk.nama_kk}</p>
                                                            <p className="text-xs text-emerald-950/60 font-mono mt-0.5 tabular-nums">
                                                                {kk.nik_kk}
                                                            </p>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                                                                    kat === 'USAHA'
                                                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                                                        : kat === 'KOS'
                                                                        ? 'bg-emerald-50/75 text-emerald-950 border-emerald-950/15'
                                                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                }`}
                                                            >
                                                                {badgeLabel}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right font-mono font-bold text-emerald-950 tabular-nums">
                                                            {rupiah(kk.jumlah)}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            {renderStatusBadge(kk.status)}
                                                        </td>
                                                        <td className="px-6 py-4 text-center space-x-1.5 whitespace-nowrap">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    router.visit(`/bendahara/iuran/detail/${kk.id}`)
                                                                }
                                                                className="bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-950/15 px-3.5 py-1.5 rounded-full font-bold text-xs transition-colors cursor-pointer"
                                                            >
                                                                Detail
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleBayarCash(kk)}
                                                                className="bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
                                                            >
                                                                Cash
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openMultiPayModal(kk)}
                                                                className="bg-emerald-950 text-white hover:bg-emerald-900 px-3.5 py-1.5 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
                                                            >
                                                                Multi
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ═══ MODAL BAYAR MULTI-BULAN ═══ */}
            {multiPayData && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 flex justify-between items-center text-white">
                            <div>
                                <h3 className="font-black text-lg">Pembayaran Multi-Bulan</h3>
                                <p className="text-emerald-200 text-xs mt-0.5">{multiPayData.nama_kk}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMultiPayData(null)}
                                className="text-white/80 hover:text-white bg-white/10 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                        <form onSubmit={submitMultiPay} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                            <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 flex justify-between items-center">
                                <div>
                                    <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider">
                                        Nominal / Bulan
                                    </p>
                                    <p className="text-xl font-black text-emerald-950 mt-0.5 tabular-nums">
                                        {rupiah(multiPayData.jumlah)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                                        Total Dipilih
                                    </p>
                                    <p className="text-xl font-black text-emerald-700 mt-0.5 tabular-nums">
                                        {rupiah(Number(multiPayData.jumlah || 0) * selectedMonths.length)}
                                    </p>
                                    <p className="text-xs font-bold text-emerald-700 tabular-nums">
                                        {selectedMonths.length} Bulan
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Pilih Bulan yang Dibayar
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {availableMonths.map((m) => {
                                        const checked = selectedMonths.includes(m.value);
                                        return (
                                            <label
                                                key={m.value}
                                                className={`cursor-pointer border-2 rounded-2xl p-3 flex items-center gap-2.5 transition-all ${
                                                    checked
                                                        ? 'border-emerald-600 bg-emerald-50/80'
                                                        : 'border-emerald-950/10 hover:bg-emerald-50/30 bg-white'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleMonth(m.value)}
                                                    className="w-4 h-4 accent-emerald-600 rounded"
                                                />
                                                <span
                                                    className={`text-xs font-bold ${
                                                        checked ? 'text-emerald-950' : 'text-emerald-950/70'
                                                    }`}
                                                >
                                                    {m.label}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Metode Pembayaran
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: 'CASH', label: 'Cash' },
                                        { value: 'TRANSFER', label: 'Transfer' },
                                        { value: 'QRIS', label: 'QRIS' },
                                    ].map((met) => {
                                        const active = multiPayForm.data.metode === met.value;
                                        return (
                                            <label
                                                key={met.value}
                                                className={`cursor-pointer border-2 rounded-2xl p-3 text-center transition-all ${
                                                    active
                                                        ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950'
                                                        : 'border-emerald-950/10 hover:bg-emerald-50/30 text-emerald-950/75'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    value={met.value}
                                                    checked={active}
                                                    onChange={(e) => multiPayForm.setData('metode', e.target.value)}
                                                    className="hidden"
                                                />
                                                <span className="text-xs font-extrabold">{met.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setMultiPayData(null)}
                                    className="flex-1 border border-emerald-950/15 hover:bg-emerald-50 text-emerald-950 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={multiPayForm.processing || selectedMonths.length === 0}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {multiPayForm.processing ? 'Memproses...' : 'Konfirmasi Lunas'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL BAYAR SATU BULAN ═══ */}
            {selectedBayar && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 flex justify-between items-center text-white">
                            <div>
                                <h3 className="font-black text-lg">Proses Pembayaran</h3>
                                <p className="text-emerald-200 text-xs mt-0.5">{selectedBayar.nama_kk}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedBayar(null)}
                                className="text-white/80 hover:text-white bg-white/10 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                        <form onSubmit={submitBayar} className="p-6 space-y-5">
                            <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 text-center">
                                <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider">
                                    Total Tagihan
                                </p>
                                <p className="text-2xl font-black text-emerald-950 mt-1 tabular-nums">
                                    {rupiah(selectedBayar.jumlah)}
                                </p>
                                <p className="text-xs text-emerald-950/65 mt-1">{selectedBayar.nama_lengkap}</p>
                            </div>

                            {/* INPUT TANGGAL BAYAR */}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Tanggal & Waktu Bayar
                                </label>
                                <input
                                    type="datetime-local"
                                    value={bayarForm.data.tgl_bayar}
                                    onChange={(e) => bayarForm.setData('tgl_bayar', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors cursor-pointer"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                    Pilih Metode Pembayaran
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: 'CASH', label: 'Cash' },
                                        { value: 'TRANSFER', label: 'Transfer' },
                                        { value: 'QRIS', label: 'QRIS' },
                                    ].map((met) => {
                                        const active = bayarForm.data.metode === met.value;
                                        return (
                                            <label
                                                key={met.value}
                                                className={`cursor-pointer border-2 rounded-2xl p-3 text-center transition-all ${
                                                    active
                                                        ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950'
                                                        : 'border-emerald-950/10 hover:bg-emerald-50/30 text-emerald-950/75'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    value={met.value}
                                                    checked={active}
                                                    onChange={(e) => bayarForm.setData('metode', e.target.value)}
                                                    className="hidden"
                                                />
                                                <span className="text-xs font-extrabold">{met.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedBayar(null)}
                                    className="flex-1 border border-emerald-950/15 hover:bg-emerald-50 text-emerald-950 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={bayarForm.processing}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {bayarForm.processing ? 'Memproses...' : 'Konfirmasi Lunas'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══ MODAL VERIFIKASI ═══ */}
            {selectedTagihan && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 flex justify-between items-center text-white">
                            <div>
                                <h3 className="font-black text-lg">Verifikasi Pembayaran</h3>
                                <p className="text-emerald-200 text-xs mt-0.5">{selectedTagihan.nama_lengkap}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedTagihan(null)}
                                className="text-white/80 hover:text-white bg-white/10 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>

                        <div className="p-6">
                            {selectedTagihan.bukti_bayar_url ? (
                                <div className="mb-4">
                                    <p className="text-[11px] font-bold text-emerald-950/60 uppercase tracking-wider mb-2">
                                        Bukti Transfer:
                                    </p>
                                    <img
                                        src={getImageUrl(selectedTagihan.bukti_bayar_url)}
                                        alt="Bukti"
                                        className="w-full max-h-60 object-contain rounded-2xl border border-emerald-950/10 bg-emerald-50/30"
                                    />
                                </div>
                            ) : (
                                <div className="mb-4 p-4 bg-emerald-50/70 text-emerald-950 rounded-2xl border border-emerald-950/15 text-xs font-bold text-center">
                                    Tidak ada foto bukti transfer yang diunggah.
                                </div>
                            )}

                            <form onSubmit={submitVerifikasi} className="space-y-4">
                                <div className="flex gap-2.5">
                                    <label
                                        className={`flex-1 p-3 border-2 rounded-2xl text-center cursor-pointer transition-all ${
                                            verifForm.data.action === 'APPROVE'
                                                ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950'
                                                : 'border-emerald-950/10 hover:bg-emerald-50/30 text-emerald-950/70'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            value="APPROVE"
                                            checked={verifForm.data.action === 'APPROVE'}
                                            onChange={(e) => verifForm.setData('action', e.target.value)}
                                            className="hidden"
                                        />
                                        <span className="text-xs font-extrabold">Terima</span>
                                    </label>
                                    <label
                                        className={`flex-1 p-3 border-2 rounded-2xl text-center cursor-pointer transition-all ${
                                            verifForm.data.action === 'TOLAK'
                                                ? 'border-rose-800 bg-rose-50/80 text-rose-900'
                                                : 'border-emerald-950/10 hover:bg-emerald-50/30 text-emerald-950/70'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            value="TOLAK"
                                            checked={verifForm.data.action === 'TOLAK'}
                                            onChange={(e) => verifForm.setData('action', e.target.value)}
                                            className="hidden"
                                        />
                                        <span className="text-xs font-extrabold">Tolak</span>
                                    </label>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-1.5">
                                        Catatan (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={verifForm.data.catatan}
                                        onChange={(e) => verifForm.setData('catatan', e.target.value)}
                                        placeholder="Catatan verifikasi atau alasan penolakan..."
                                        className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-sm bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none"
                                    />
                                </div>

                                <div className="flex gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTagihan(null)}
                                        className="flex-1 border border-emerald-950/15 hover:bg-emerald-50 text-emerald-950 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors cursor-pointer"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={verifForm.processing}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        Konfirmasi
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ MODAL EDIT PEMBAYARAN ═══ */}
            {editPaymentData && (
                <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-emerald-950/10 text-emerald-950">
                        <div className="bg-emerald-950 px-6 py-5 flex justify-between items-center text-white">
                            <h3 className="font-black text-lg">Edit Iuran</h3>
                            <button
                                type="button"
                                onClick={() => setEditPaymentData(null)}
                                className="text-white/80 hover:text-white bg-white/10 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                        <form onSubmit={submitEditPayment} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/60 mb-1.5 uppercase tracking-wider">
                                    Nama KK
                                </label>
                                <input
                                    type="text"
                                    value={editPaymentData.nama_kk}
                                    className="w-full bg-emerald-50/40 border border-emerald-950/10 rounded-2xl px-4 py-2.5 text-sm font-bold text-emerald-950/50 cursor-not-allowed"
                                    disabled
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 mb-1.5 uppercase tracking-wider">
                                    Nominal Tagihan (Rp)
                                </label>
                                <input
                                    type="number"
                                    value={editForm.data.jumlah}
                                    onChange={(e) => editForm.setData('jumlah', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-base font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors tabular-nums"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 mb-1.5 uppercase tracking-wider">
                                    Status Pembayaran
                                </label>
                                <select
                                    value={editForm.data.status}
                                    onChange={(e) => editForm.setData('status', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors cursor-pointer"
                                >
                                    <option value="BELUM">Belum Bayar</option>
                                    <option value="LUNAS">Lunas</option>
                                    <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
                                </select>
                            </div>
                            
                            {/* INPUT TANGGAL BAYAR DI EDIT */}
                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 mb-1.5 uppercase tracking-wider">
                                    Tanggal & Waktu Bayar
                                </label>
                                <input
                                    type="datetime-local"
                                    value={editForm.data.tgl_bayar}
                                    onChange={(e) => editForm.setData('tgl_bayar', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors cursor-pointer"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-emerald-950/70 mb-1.5 uppercase tracking-wider">
                                    Metode Pembayaran
                                </label>
                                <select
                                    value={editForm.data.metode}
                                    onChange={(e) => editForm.setData('metode', e.target.value)}
                                    className="w-full border border-emerald-950/15 rounded-2xl px-4 py-2.5 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors cursor-pointer"
                                >
                                    <option value="">- Pilih Metode -</option>
                                    <option value="CASH">Cash</option>
                                    <option value="TRANSFER">Transfer</option>
                                    <option value="QRIS">QRIS</option>
                                </select>
                            </div>

                            <div className="flex gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setEditPaymentData(null)}
                                    className="flex-1 border border-emerald-950/15 hover:bg-emerald-50 text-emerald-950 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-full text-xs md:text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

IuranIndex.layout = (page) => <AppLayout title="Iuran & Tagihan RT">{page}</AppLayout>;