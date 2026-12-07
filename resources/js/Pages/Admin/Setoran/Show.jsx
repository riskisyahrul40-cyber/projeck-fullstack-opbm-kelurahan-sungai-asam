import AppLayout from '@/Layouts/AppLayout';
import StatusSetoran, { labelStatusSetoran } from '@/Components/StatusSetoran';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

const rupiah = (angka) => angka == null ? '—' : 'Rp ' + Number(angka).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const labelAksi = {
    DIAJUKAN: 'Setoran diajukan',
    DIAJUKAN_ULANG: 'Setoran diajukan ulang',
    DITERIMA: 'Setoran diterima',
    DITOLAK: 'Setoran ditolak',
    KOREKSI: 'Nominal dikoreksi',
    DIBUKA_ULANG: 'Penerimaan dibatalkan',
};
const labelKolom = {
    status: 'Status', total_disetor: 'Pengajuan', nominal_aktual: 'Diterima',
    selisih: 'Selisih', catatan_rt: 'Catatan RT', catatan_paguyuban: 'Catatan Paguyuban',
};
const formulir = {
    terima: 'Terima setoran', tolak: 'Tolak setoran', koreksi: 'Koreksi nominal', batal: 'Batalkan penerimaan',
};

function nilai(kolom, isi) {
    if (kolom === 'status') return labelStatusSetoran[isi] || '—';
    if (['total_disetor', 'nominal_aktual', 'selisih'].includes(kolom)) return rupiah(isi);
    return isi || '—';
}

export default function AdminSetoranShow({ setoran, aktivitas }) {
    const [aksi, setAksi] = useState(null);
    const form = useForm({ versi: setoran.versi, nominal_aktual: null, alasan: '' });
    const butuhNominal = ['terima', 'koreksi'].includes(aksi);
    const berbeda = butuhNominal && form.data.nominal_aktual !== '' && Number(form.data.nominal_aktual) !== Number(setoran.total_disetor);
    const opsi = setoran.status === 'MENUNGGU' ? ['terima', 'tolak'] : setoran.status === 'DITERIMA' ? ['koreksi', 'batal'] : [];

    function pilih(baru) {
        form.clearErrors();
        form.setData({
            versi: setoran.versi,
            nominal_aktual: baru === 'terima' ? setoran.total_disetor : baru === 'koreksi' ? setoran.nominal_aktual : null,
            alasan: '',
        });
        setAksi(baru);
    }

    function simpan(event) {
        event.preventDefault();
        form.post('/admin/setoran/' + setoran.id + '/' + aksi, {
            preserveScroll: true,
            onSuccess: () => setAksi(null),
        });
    }

    return (
        <>
            <Head title="Detail Setoran" />
            <div className="mx-auto max-w-4xl space-y-5 text-emerald-950">
                <Link className="text-sm font-semibold underline" href={'/admin/setoran?' + new URLSearchParams({ bulan: setoran.periode, rt_id: setoran.rt_id })}>
                    Kembali ke Setoran RT
                </Link>
                <section className="space-y-5 rounded-3xl border border-emerald-950/10 bg-white p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-extrabold">{setoran.rt}</h1>
                            <p className="mt-1 text-sm text-slate-700">Setoran {setoran.bulan} · {setoran.tgl_setor || 'Waktu setor belum tercatat'}</p>
                        </div>
                        <StatusSetoran status={setoran.status} />
                    </div>
                    <dl className="grid gap-3 sm:grid-cols-3">
                        {[
                            ['Nominal diajukan', setoran.total_disetor],
                            ['Nominal diterima', setoran.nominal_aktual],
                            ['Selisih', setoran.selisih],
                        ].map(([label, angka]) => (
                            <div key={label} className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                                <dt className="text-xs font-semibold text-emerald-800">{label}</dt>
                                <dd className="mt-1 font-bold tabular-nums">{rupiah(angka)}</dd>
                            </div>
                        ))}
                    </dl>
                    {(setoran.total_cash > 0 || setoran.total_transfer > 0 || setoran.total_qris > 0) && (
                        <p className="text-sm text-slate-700">Tunai {rupiah(setoran.total_cash)} · Transfer {rupiah(setoran.total_transfer)} · QRIS {rupiah(setoran.total_qris)}</p>
                    )}
                    <div className="space-y-2 text-sm">
                        {setoran.bukti_url ? (
                            <a href={setoran.bukti_url} target="_blank" rel="noreferrer" className="inline-flex rounded-xl border border-emerald-200 px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-50">Lihat bukti setoran</a>
                        ) : <p className="text-slate-700">Bukti setoran belum tersedia.</p>}
                        {setoran.catatan_rt && <p className="break-words">Catatan RT: {setoran.catatan_rt}</p>}
                        {setoran.catatan_paguyuban && <p className="break-words">Catatan Paguyuban: {setoran.catatan_paguyuban}</p>}
                        {setoran.pemeriksa && <p className="text-slate-700">Diperiksa oleh {setoran.pemeriksa} · {setoran.tgl_konfirmasi} WIB</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {opsi.map((pilihan) => (
                            <button key={pilihan} type="button" onClick={() => pilih(pilihan)} aria-pressed={aksi === pilihan}
                                className={pilihan === 'terima' ? 'rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white' : 'rounded-xl border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50'}>
                                {formulir[pilihan]}
                            </button>
                        ))}
                    </div>
                    {aksi && (
                        <form onSubmit={simpan} className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                            <h2 className="font-bold">{formulir[aksi]}</h2>
                            {aksi === 'batal' && <p className="text-sm">Setoran kembali menunggu verifikasi dan dikeluarkan dari total penerimaan sampai diterima kembali.</p>}
                            {butuhNominal && (
                                <label className="block text-sm font-semibold">
                                    Nominal yang benar-benar diterima
                                    <input type="number" required min="0.01" step="0.01" value={form.data.nominal_aktual ?? ''}
                                        onChange={(e) => form.setData('nominal_aktual', e.target.value)}
                                        className="mt-1 block w-full rounded-xl border-emerald-200 px-3 py-2 text-sm sm:max-w-xs" />
                                    {form.errors.nominal_aktual && <span className="block text-xs text-rose-800">{form.errors.nominal_aktual}</span>}
                                    {berbeda && <span className="mt-1 block text-xs text-amber-900">Selisih {rupiah(Number(form.data.nominal_aktual) - setoran.total_disetor)}</span>}
                                </label>
                            )}
                            <label className="block text-sm font-semibold">
                                {aksi !== 'terima' || berbeda ? 'Alasan' : 'Catatan (opsional)'}
                                <textarea required={aksi !== 'terima' || berbeda} rows={3} maxLength={1000} value={form.data.alasan}
                                    onChange={(e) => form.setData('alasan', e.target.value)} className="mt-1 block w-full rounded-xl border-emerald-200 px-3 py-2 text-sm" />
                                {form.errors.alasan && <span className="block text-xs text-rose-800">{form.errors.alasan}</span>}
                            </label>
                            {form.errors.status && <p className="text-sm text-rose-800">{form.errors.status} <Link href={'/admin/setoran/' + setoran.id} className="underline">Muat ulang detail</Link></p>}
                            <div className="flex gap-2">
                                <button disabled={form.processing} className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                                    {form.processing ? 'Menyimpan…' : 'Simpan keputusan'}
                                </button>
                                <button type="button" onClick={() => setAksi(null)} className="px-3 py-2 text-sm font-semibold">Tutup</button>
                            </div>
                        </form>
                    )}
                </section>

                <section className="space-y-3" aria-label="Riwayat setoran">
                    <h2 className="text-lg font-extrabold">Riwayat Setoran</h2>
                    {aktivitas.data.length === 0 && <p className="text-sm text-slate-700">Riwayat perubahan mulai dicatat sejak fitur ini aktif.</p>}
                    {aktivitas.data.map((item) => (
                        <article key={item.id} className="rounded-2xl border border-emerald-950/10 bg-white p-4">
                            <h3 className="font-bold">{labelAksi[item.aksi] || item.aksi}</h3>
                            <p className="mt-1 text-xs text-slate-700">{item.nama_pengguna || 'Sistem'} · {item.waktu} WIB</p>
                            {item.alasan && <p className="mt-2 break-words text-sm">{item.alasan}</p>}
                            <dl className="mt-3 grid gap-1 text-sm">
                                {Object.entries(item.sesudah).filter(([key, value]) => value !== (item.sebelum?.[key] ?? null)).map(([key, value]) => (
                                    <div key={key} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
                                        <dt className="font-semibold">{labelKolom[key]}</dt>
                                        <dd className="break-words">{nilai(key, item.sebelum?.[key])} → {nilai(key, value)}</dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    ))}
                    {(aktivitas.prev_page_url || aktivitas.next_page_url) && (
                        <nav aria-label="Halaman riwayat" className="flex gap-4 text-sm font-semibold">
                            {aktivitas.prev_page_url && <Link href={aktivitas.prev_page_url}>Lebih baru</Link>}
                            {aktivitas.next_page_url && <Link href={aktivitas.next_page_url}>Lebih lama</Link>}
                        </nav>
                    )}
                </section>
            </div>
        </>
    );
}

AdminSetoranShow.layout = (page) => <AppLayout title="Detail Setoran">{page}</AppLayout>;
