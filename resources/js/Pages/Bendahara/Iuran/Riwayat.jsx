import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

const labelKolom = {
    jenis: 'Jenis', judul: 'Judul', keterangan: 'Keterangan', bulan: 'Periode',
    jumlah: 'Nominal', status: 'Status', metode: 'Metode', tgl_bayar: 'Tanggal bayar',
    jatuh_tempo: 'Jatuh tempo', catatan_verifikasi: 'Catatan verifikasi',
    tgl_upload_bukti: 'Bukti diunggah', dibatalkan_pada: 'Waktu pembatalan',
    alasan_pembatalan: 'Alasan pembatalan',
};
const statusLabel = {
    BELUM: 'Belum bayar', LUNAS: 'Lunas', MENUNGGU_VERIFIKASI: 'Menunggu verifikasi',
    DITOLAK: 'Ditolak', DIBATALKAN: 'Dibatalkan',
};
const aksiLabel = {
    DITERBITKAN: 'Tagihan diterbitkan', DIUBAH: 'Tagihan diperbarui',
    DIVERIFIKASI: 'Pembayaran diverifikasi', DITOLAK: 'Pembayaran ditolak',
    DIBATALKAN: 'Tagihan dibatalkan',
};
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2 });
const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' });

function nilai(kolom, isi) {
    if (isi === null || isi === undefined || isi === '') return '—';
    if (kolom === 'jumlah') return rupiah.format(Number(isi));
    if (kolom === 'status') return statusLabel[isi] || isi;
    return isi;
}

export default function RiwayatIuran({ tagihan, aktivitas }) {
    const [bukaForm, setBukaForm] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ alasan: '' });
    const kembali = '/bendahara/iuran?' + new URLSearchParams({ bulan: tagihan.bulan });
    const labelBatal = tagihan.jenis === 'DENDA' ? 'Batalkan Denda' : 'Batalkan Tagihan';

    function batal(event) {
        event.preventDefault();
        post(`/bendahara/iuran/${tagihan.id}/batal`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setBukaForm(false);
            },
        });
    }

    return (
        <>
            <Head title="Riwayat Tagihan" />
            <div className="mx-auto max-w-4xl space-y-5 text-emerald-950">
                <Link href={kembali} className="text-sm font-semibold text-emerald-800 underline">Kembali ke Iuran</Link>
                <section className="rounded-3xl border border-emerald-950/10 bg-white p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-extrabold">Riwayat Tagihan</h1>
                            <p className="mt-2 font-semibold">{tagihan.nama}</p>
                            <p className="text-sm text-slate-700">{tagihan.keluarga} · {tagihan.periode}</p>
                        </div>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-semibold">
                            {statusLabel[tagihan.status] || tagihan.status}
                        </span>
                    </div>
                    {tagihan.alasan_pembatalan && (
                        <p className="mt-4 text-sm text-slate-700">Alasan pembatalan: {tagihan.alasan_pembatalan}</p>
                    )}
                    {tagihan.boleh_dibatalkan && !bukaForm && (
                        <button type="button" onClick={() => setBukaForm(true)} className="mt-5 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50">
                            {labelBatal}
                        </button>
                    )}
                    {tagihan.boleh_dibatalkan && bukaForm && (
                        <form onSubmit={batal} className="mt-5 space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                            <label htmlFor="alasan-pembatalan" className="block text-sm font-semibold">Alasan pembatalan</label>
                            <textarea id="alasan-pembatalan" required maxLength={1000} value={data.alasan}
                                onChange={(event) => setData('alasan', event.target.value)}
                                rows={3} className="w-full rounded-xl border border-rose-200 bg-white p-3 text-sm" />
                            {errors.alasan && <p className="text-sm text-rose-900">{errors.alasan}</p>}
                            <p className="text-sm text-slate-700">Alasan ini akan terlihat oleh warga yang ditagih.</p>
                            <div className="flex flex-wrap gap-2">
                                <button type="submit" disabled={processing} className="rounded-xl bg-rose-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                                    {processing ? 'Menyimpan…' : 'Konfirmasi Pembatalan'}
                                </button>
                                <button type="button" onClick={() => setBukaForm(false)} className="rounded-xl px-4 py-2 text-sm font-semibold">Kembali</button>
                            </div>
                        </form>
                    )}
                </section>
                <section aria-label="Catatan aktivitas" className="space-y-4">
                    {aktivitas.data.length === 0 && (
                        <p className="rounded-2xl border border-emerald-950/10 bg-white p-5 text-sm text-slate-700">
                            Belum ada perubahan yang tercatat. Riwayat mulai dicatat setelah fitur ini aktif.
                        </p>
                    )}
                    {aktivitas.data.map((item) => (
                        <article key={item.id} className="rounded-2xl border border-emerald-950/10 bg-white p-5">
                            <h2 className="font-bold">{aksiLabel[item.aksi]}</h2>
                            <p className="mt-1 text-sm text-slate-700">{item.nama_pengguna || 'Sistem'} · {tanggal.format(new Date(item.created_at))}</p>
                            {item.alasan && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{item.alasan}</p>}
                            <dl className="mt-4 grid gap-2 text-sm">
                                {Object.entries(item.sesudah).map(([kolom, isi]) => (
                                    <div key={kolom} className="grid gap-1 border-t border-emerald-950/10 pt-2 sm:grid-cols-[10rem_1fr]">
                                        <dt className="font-semibold">{labelKolom[kolom] || kolom}</dt>
                                        <dd className="break-words">
                                            {item.sebelum && <span className="text-slate-600">{nilai(kolom, item.sebelum[kolom])} → </span>}
                                            {nilai(kolom, isi)}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    ))}
                    {(aktivitas.prev_page_url || aktivitas.next_page_url) && (
                        <nav aria-label="Halaman riwayat" className="flex gap-4 text-sm font-semibold text-emerald-800">
                            {aktivitas.prev_page_url && <Link href={aktivitas.prev_page_url}>Lebih baru</Link>}
                            {aktivitas.next_page_url && <Link href={aktivitas.next_page_url}>Lebih lama</Link>}
                        </nav>
                    )}
                </section>
            </div>
        </>
    );
}

RiwayatIuran.layout = (page) => <AppLayout title="Riwayat Tagihan">{page}</AppLayout>;
