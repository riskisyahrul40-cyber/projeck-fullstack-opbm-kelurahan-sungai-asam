import AppLayout from '@/Layouts/AppLayout';
import StatusSetoran from '@/Components/StatusSetoran';
import { rupiahSetoran } from '@/Components/TabelSetoranRt';
import { PanelOperasional, PesanForm, kontrol, tombol } from '@/Components/PanelOperasional';
import { Head, Link, useForm } from '@inertiajs/react';

function AjukanUlang({ setoran }) {
    const form = useForm({ total_setor: setoran.total_setor, catatan: setoran.catatan ?? '', bukti_setoran: null, versi: setoran.versi });

    return (
        <PanelOperasional title="Ajukan Ulang Setoran">
            <form className="grid min-w-0 gap-3" onSubmit={(event) => {
                event.preventDefault();
                form.post(setoran.url_ajukan_ulang, { forceFormData: true });
            }}>
                <label className="grid gap-1 text-sm font-semibold">Jumlah setor (Rp)
                    <input className={kontrol} type="number" min="1000" step="0.01" required value={form.data.total_setor} onChange={(event) => form.setData('total_setor', event.target.value)} />
                </label>
                <label className="grid gap-1 text-sm font-semibold">Catatan (opsional)
                    <textarea className={kontrol} rows={2} maxLength={255} value={form.data.catatan} onChange={(event) => form.setData('catatan', event.target.value)} />
                </label>
                <label className="grid min-w-0 gap-1 text-sm font-semibold">Bukti setoran
                    <input className={kontrol} type="file" accept=".jpg,.jpeg,.png,.pdf" required={!setoran.bukti_url || Number(form.data.total_setor) !== setoran.total_setor} onChange={(event) => form.setData('bukti_setoran', event.target.files[0] ?? null)} />
                    <span className="text-xs font-normal text-emerald-950/75">JPG, PNG, atau PDF, maksimal 5 MB. Unggah bukti baru jika jumlah setoran berubah.</span>
                </label>
                <PesanForm errors={form.errors} />
                <button className={tombol + ' justify-self-start'} disabled={form.processing}>Kirim ulang setoran</button>
            </form>
        </PanelOperasional>
    );
}

export default function DetailSetoranPaguyuban({ setoran }) {
    const data = [
        ['Waktu pengajuan (WIB)', setoran.tanggal],
        ...(setoran.waktu_konfirmasi ? [[setoran.status === 'DITERIMA' ? 'Waktu konfirmasi (WIB)' : 'Waktu pemeriksaan (WIB)', setoran.waktu_konfirmasi]] : []),
        ['Nominal diajukan', rupiahSetoran(setoran.total_setor)],
        ['Nominal diterima', rupiahSetoran(setoran.nominal_aktual)],
        ['Selisih', rupiahSetoran(setoran.selisih)],
        ['Catatan RT', setoran.catatan],
        ['Catatan Paguyuban', setoran.catatan_paguyuban],
    ];

    return (
        <div className="mx-auto max-w-3xl space-y-5 pb-12 text-emerald-950">
            <Head title="Detail Setoran ke Paguyuban" />
            <Link href="/bendahara/setor-paguyuban" className="inline-block text-sm font-bold text-emerald-800 hover:underline">← Kembali ke Setor Paguyuban</Link>
            <section className="overflow-hidden rounded-3xl border border-emerald-950/10 bg-white">
                <header className="flex flex-wrap items-start justify-between gap-4 bg-emerald-950 p-6 text-white">
                    <div><h1 className="text-2xl font-black">Detail Setoran</h1><p className="mt-1 text-sm text-emerald-100">{setoran.nama_rt} · {setoran.bulan}</p></div>
                    <StatusSetoran status={setoran.status} label={{ DITERIMA: 'Dikonfirmasi', DITOLAK: 'Perlu diperbaiki' }[setoran.status]} />
                </header>
                <dl className="divide-y divide-emerald-950/10 px-6">
                    {data.map(([label, isi]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-2"><dt className="text-sm font-semibold">{label}</dt><dd className="break-words text-sm">{isi || '—'}</dd></div>)}
                </dl>
                <div className="px-6 pb-6 pt-2">
                    {setoran.bukti_url ? <a href={setoran.bukti_url} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Buka bukti setoran</a> : <p className="text-sm text-emerald-950/70">Bukti setoran belum tersedia.</p>}
                </div>
            </section>
            {setoran.url_ajukan_ulang && <AjukanUlang key={setoran.versi} setoran={setoran} />}
        </div>
    );
}

DetailSetoranPaguyuban.layout = (page) => <AppLayout title="Detail Setoran ke Paguyuban">{page}</AppLayout>;
