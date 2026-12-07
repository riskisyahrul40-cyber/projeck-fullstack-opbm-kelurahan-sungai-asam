import Pilihan from '@/Components/Pilihan';
import React, { useRef } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function IuranCreate({
    keluargaList = [],
    defaultIuranKk = 0,
    defaultIuranKos = 0,
}) {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const referensiPenerbitan = useRef(null);

    const { data, setData, post, processing, errors, transform } = useForm({
        target_type: 'ALL',
        keluarga_id: '',
        jenis: 'IURAN_SAMPAH',
        judul: '',
        jumlah: defaultIuranKk,
        keterangan: '',
        bulan: currentMonth,
        jatuh_tempo: '',
    });

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    const getLabelTipeKeluarga = (tipe) => {
        if (tipe === 'RUMAH_KOS') return 'Kos';
        if (tipe === 'PELAKU_USAHA') return 'Usaha';
        return 'Biasa';
    };

    const selectedKeluarga = keluargaList.find(
        (k) => String(k.id) === String(data.keluarga_id)
    );

    const handleJenisChange = (val) => {
        setData((prev) => ({
            ...prev,
            jenis: val,
            target_type: val === 'DENDA' ? 'SPECIFIC' : prev.target_type,
            jumlah: val === 'IURAN_SAMPAH' ? defaultIuranKk : prev.jumlah,
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        if (processing) return;

        if (data.jenis === 'DENDA' && !referensiPenerbitan.current) {
            referensiPenerbitan.current = Array.from(
                window.crypto.getRandomValues(new Uint8Array(16)),
                (byte) => byte.toString(16).padStart(2, '0'),
            ).join('');
        }

        transform((nilai) => ({
            ...nilai,
            referensi_penerbitan: nilai.jenis === 'DENDA' ? referensiPenerbitan.current : null,
        }));
        post('/bendahara/iuran/manual', {
            onSuccess: () => { referensiPenerbitan.current = null; },
            onError: () => { referensiPenerbitan.current = null; },
        });
    };

    const labelJenis = {
        IURAN_SAMPAH: 'Iuran Sampah',
        SUMBANGAN: 'Sumbangan',
        KEGIATAN_RT: 'Kegiatan RT',
        KEBERSIHAN: 'Kebersihan',
        DENDA: 'Denda',
    };

    return (
        <>
            <Head title="Buat Tagihan Baru" />
            <div className="max-w-6xl mx-auto pb-12 text-emerald-950 font-sans antialiased">

                {/* ═══ HEADER ═══ */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3.5">
                        <Link
                            href="/bendahara/iuran"
                            className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 border border-emerald-950/15 text-emerald-950 px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-xs transition-colors"
                        >
                            Kembali
                        </Link>
                        <div>
                            <h1 className="text-2xl font-black text-emerald-950 tracking-tight">
                                Buat Tagihan Baru
                            </h1>
                            <p className="text-xs md:text-sm text-emerald-950/60 font-medium">
                                Buat tagihan iuran massal atau khusus untuk warga / pelaku usaha tertentu.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">

                    {/* ═══ KOLOM KIRI: FORM ISIAN ═══ */}
                    <div className="lg:col-span-2">
                        <form
                            onSubmit={submit}
                            className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-emerald-950/10 bg-emerald-50/40 flex items-center justify-between">
                                <h2 className="text-base font-extrabold text-emerald-950">
                                    Form Penerbitan Tagihan
                                </h2>
                                <span className="text-xs font-bold text-emerald-700">
                                    Tarif Kos: {rupiah(defaultIuranKos)}
                                </span>
                            </div>

                            <div className="p-6 md:p-8 space-y-6">
                                {/* Sasaran Tagihan */}
                                <div className="space-y-2.5">
                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider">
                                        Sasaran Tagihan *
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <label
                                            className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                                                data.target_type === 'ALL'
                                                    ? 'border-emerald-600 bg-emerald-50/80 shadow-xs'
                                                    : 'border-emerald-950/10 hover:bg-emerald-50/30'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                value="ALL"
                                                checked={data.target_type === 'ALL'}
                                                onChange={(e) => setData('target_type', e.target.value)}
                                                className="hidden"
                                            />
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                        data.target_type === 'ALL'
                                                            ? 'border-emerald-600'
                                                            : 'border-emerald-950/30'
                                                    }`}
                                                >
                                                    {data.target_type === 'ALL' && (
                                                        <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-emerald-950 text-sm">
                                                        Semua Warga
                                                    </p>
                                                    <p className="text-xs text-emerald-950/60 mt-0.5">
                                                        Didistribusikan ke seluruh KK / usaha aktif
                                                    </p>
                                                </div>
                                            </div>
                                        </label>

                                        <label
                                            className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                                                data.target_type === 'SPECIFIC'
                                                    ? 'border-emerald-600 bg-emerald-50/80 shadow-xs'
                                                    : 'border-emerald-950/10 hover:bg-emerald-50/30'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                value="SPECIFIC"
                                                checked={data.target_type === 'SPECIFIC'}
                                                onChange={(e) => setData('target_type', e.target.value)}
                                                className="hidden"
                                            />
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                        data.target_type === 'SPECIFIC'
                                                            ? 'border-emerald-600'
                                                            : 'border-emerald-950/30'
                                                    }`}
                                                >
                                                    {data.target_type === 'SPECIFIC' && (
                                                        <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-emerald-950 text-sm">
                                                        Warga / Usaha Spesifik
                                                    </p>
                                                    <p className="text-xs text-emerald-950/60 mt-0.5">
                                                        Pilih satu KK atau unit usaha tertentu
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {data.target_type === 'SPECIFIC' && (
                                    <div>
                                        <Pilihan
                                            label="Pilih Warga / Pelaku Usaha *"
                                            value={data.keluarga_id}
                                            onChange={(nilai) => setData('keluarga_id', nilai)}
                                        >
                                            <option value="">-- Pilih Nama Warga / Usaha --</option>
                                            {keluargaList.map((k) => (
                                                <option key={k.id} value={k.id}>
                                                    {k.nama_kk} ({k.nik_kk}) - {getLabelTipeKeluarga(k.tipe_keluarga)}
                                                </option>
                                            ))}
                                        </Pilihan>
                                        {errors.keluarga_id && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.keluarga_id}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <hr className="border-emerald-950/10" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <Pilihan
                                            label="Jenis Tagihan *"
                                            value={data.jenis}
                                            onChange={handleJenisChange}
                                        >
                                            <option value="IURAN_SAMPAH">Iuran Sampah</option>
                                            <option value="SUMBANGAN">Sumbangan</option>
                                            <option value="KEGIATAN_RT">Kegiatan RT</option>
                                            <option value="KEBERSIHAN">Kebersihan</option>
                                            <option value="DENDA">Denda</option>
                                        </Pilihan>
                                        {errors.jenis && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.jenis}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Bulan Tagihan *
                                        </label>
                                        <input
                                            type="month"
                                            value={data.bulan}
                                            onChange={(e) => setData('bulan', e.target.value)}
                                            className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-bold bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors text-emerald-950 cursor-pointer"
                                            required
                                        />
                                        {errors.bulan && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.bulan}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Judul Tagihan *
                                        </label>
                                        <input
                                            type="text"
                                            value={data.judul}
                                            onChange={(e) => setData('judul', e.target.value)}
                                            placeholder="Contoh: Iuran Wajib Bulan Ini"
                                            className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors text-emerald-950"
                                            required
                                        />
                                        {errors.judul && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.judul}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            Nominal Tagihan (Rp) *
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/60 font-extrabold text-sm">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                value={data.jumlah}
                                                onChange={(e) => setData('jumlah', e.target.value)}
                                                className="w-full border border-emerald-950/15 rounded-2xl pl-12 pr-4 py-3 text-lg font-black bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors text-emerald-950 tabular-nums"
                                                required
                                            />
                                        </div>
                                        {errors.jumlah && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.jumlah}
                                            </p>
                                        )}
                                    </div>

                                    <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider">
                                        Jatuh tempo (opsional)
                                        <input type="date" value={data.jatuh_tempo}
                                            onChange={(event) => setData('jatuh_tempo', event.target.value)}
                                            className="mt-2 w-full rounded-2xl border border-emerald-950/15 bg-emerald-50/30 px-4 py-3 text-sm font-normal" />
                                        {errors.jatuh_tempo && <span className="mt-1 block text-rose-900">{errors.jatuh_tempo}</span>}
                                    </label>

                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-emerald-950/70 uppercase tracking-wider mb-2">
                                            {data.jenis === 'DENDA' ? 'Alasan Denda' : 'Keterangan (Opsional)'}
                                        </label>
                                        <textarea
                                            required={data.jenis === 'DENDA'}
                                            maxLength={2000}
                                            value={data.keterangan}
                                            onChange={(e) => setData('keterangan', e.target.value)}
                                            rows={3}
                                            placeholder="Tambahkan catatan atau detail tagihan..."
                                            className="w-full border border-emerald-950/15 rounded-2xl px-4 py-3 text-sm font-medium bg-emerald-50/30 focus:bg-white focus:border-emerald-600 outline-none transition-colors text-emerald-950 resize-none"
                                        />
                                        {errors.keterangan && (
                                            <p className="text-rose-900 text-xs font-bold mt-1.5">
                                                {errors.keterangan}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-emerald-950/10 bg-emerald-50/30 flex flex-col-reverse sm:flex-row justify-end gap-3">
                                <Link
                                    href="/bendahara/iuran"
                                    className="px-6 py-2.5 rounded-full text-xs md:text-sm font-bold text-center text-emerald-950 bg-white border border-emerald-950/15 hover:bg-emerald-50 transition-colors"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-7 py-2.5 rounded-full text-xs md:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan & Terbitkan Tagihan'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* ═══ KOLOM KANAN: LIVE PREVIEW ═══ */}
                    <div className="lg:col-span-1">
                        <div className="relative overflow-hidden bg-emerald-950 rounded-[2rem] p-6 md:p-7 shadow-xl shadow-emerald-950/15 lg:sticky lg:top-6 text-white border border-white/10">
                            <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

                            <div className="relative z-10 space-y-5">
                                <div className="text-center pb-5 border-b border-white/10">
                                    <p className="text-[10px] text-emerald-200 uppercase tracking-widest font-bold mb-1">
                                        Pratinjau Tagihan
                                    </p>
                                    <h3 className="text-lg font-black text-white">Ringkasan Penerbitan</h3>
                                </div>

                                <div className="space-y-3.5 text-sm">
                                    <div>
                                        <p className="text-xs text-white/60 mb-0.5">Ditujukan Untuk</p>
                                        <p className="font-extrabold text-white">
                                            {data.target_type === 'ALL'
                                                ? 'Seluruh Warga & Usaha Aktif'
                                                : selectedKeluarga
                                                ? `${selectedKeluarga.nama_kk} (${getLabelTipeKeluarga(selectedKeluarga.tipe_keluarga)})`
                                                : 'Warga / Usaha Spesifik'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/60 mb-0.5">Jenis Iuran</p>
                                        <p className="font-bold text-emerald-200">
                                            {labelJenis[data.jenis] || String(data.jenis || '').replace(/_/g, ' ')}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/60 mb-0.5">Judul Tagihan</p>
                                        <p className="font-bold text-white/90">{data.judul || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/60 mb-0.5">Periode</p>
                                        <p className="font-bold font-mono tabular-nums">{data.bulan || '-'}</p>
                                    </div>
                                </div>

                                <div className="bg-white/10 p-5 rounded-2xl border border-white/15 mt-4 text-center">
                                    <p className="text-xs text-emerald-200 font-semibold mb-1">
                                        Nominal Tagihan
                                    </p>
                                    <p className="text-2xl md:text-3xl font-black text-emerald-300 tabular-nums">
                                        {rupiah(data.jumlah)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}

IuranCreate.layout = (page) => <AppLayout title="Buat Tagihan">{page}</AppLayout>;
