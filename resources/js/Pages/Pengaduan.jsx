import AppLayout from '@/Layouts/AppLayout';
import Pilihan from '@/Components/Pilihan';
import { HalamanDaftar, JudulOperasional, PanelOperasional, PesanForm, kontrol, tombol, tombolRingan } from '@/Components/PanelOperasional';
import { Head, Link, useForm } from '@inertiajs/react';

const label = { DITERIMA: 'Diterima', DIPROSES: 'Diproses', SELESAI: 'Selesai' };

function Entri({ item, warga, detail }) {
    const statusBerikut = item.status === 'DITERIMA' ? 'DIPROSES' : 'SELESAI';
    const form = useForm({ status: statusBerikut, catatan: '' });

    return (
        <article className="grid min-w-0 gap-3 rounded-2xl border border-emerald-950/10 p-4">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 break-words font-extrabold">
                        {!warga && !detail
                            ? <Link href={`/bendahara/pengaduan/${item.id}`} className="hover:underline">{item.judul}</Link>
                            : item.judul}
                    </h3>
                    {!warga && item.status === 'DITERIMA' && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">Baru</span>}
                </div>
                <p className="mt-1 text-xs text-emerald-950/75">{item.kategori} · {label[item.status]}{!warga && ` · ${item.nama} · ${item.waktu_masuk} WIB`}</p>
            </div>
            <p className="whitespace-pre-line break-words text-sm">{item.isi}</p>
            <details className="rounded-xl bg-emerald-50 p-3 text-sm">
                <summary className="cursor-pointer font-bold">Riwayat tindak lanjut</summary>
                <ol className="mt-3 grid gap-3">
                    {item.riwayat.map((entry, index) => <li key={index}>
                        <p className="font-semibold">{label[entry.status]} · {entry.nama}</p>
                        <p className="text-xs text-emerald-950/70">{entry.waktu} WIB</p>
                        <p className="whitespace-pre-line break-words">{entry.catatan}</p>
                    </li>)}
                </ol>
            </details>
            {!warga && item.status !== 'SELESAI' && (
                <form className="grid gap-2" onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/bendahara/pengaduan/' + item.id, { preserveScroll: true, onSuccess: () => form.reset('catatan') });
                }}>
                    <label className="grid gap-1 text-sm font-bold">Catatan tindak lanjut
                        <textarea required maxLength={2000} rows={2} value={form.data.catatan} onChange={(e) => form.setData('catatan', e.target.value)} className={kontrol} />
                    </label>
                    <PesanForm errors={form.errors} />
                    <button className={tombol + ' justify-self-start'} disabled={form.processing}>{statusBerikut === 'DIPROSES' ? 'Mulai proses' : 'Tandai selesai'}</button>
                </form>
            )}
        </article>
    );
}

export default function Pengaduan({ pengaduan, warga, status, kategori, detail }) {
    const form = useForm({ kategori: 'PENGANGKUTAN', judul: '', isi: '' });
    const filter = useForm({ status });
    const tujuan = warga ? '/warga/pengaduan' : '/bendahara/pengaduan';

    return (
        <div className="grid gap-5 pb-10 text-emerald-950">
            <Head title="Pengaduan Warga" />
            <JudulOperasional title={detail ? 'Detail Pengaduan' : 'Pengaduan Warga'}>
                {!detail && <p className="text-sm text-white/80">Laporkan kendala pengangkutan atau pembayaran dan ikuti tindak lanjutnya.</p>}
            </JudulOperasional>
            {warga && <PanelOperasional title="Buat Pengaduan">
                <form className="grid gap-3" onSubmit={(event) => {
                    event.preventDefault();
                    form.post(tujuan, { preserveScroll: true, onSuccess: () => form.reset() });
                }}>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Pilihan label="Kategori" value={form.data.kategori} onChange={(v) => form.setData('kategori', v)}>
                            {Object.entries(kategori).map(([key, nama]) => <option key={key} value={key}>{nama}</option>)}
                        </Pilihan>
                        <label className="grid gap-1 text-xs font-bold">Judul<input required maxLength={150} value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} className={kontrol} /></label>
                    </div>
                    <label className="grid gap-1 text-xs font-bold">Uraian kendala<textarea required maxLength={3000} rows={4} value={form.data.isi} onChange={(e) => form.setData('isi', e.target.value)} className={kontrol} /></label>
                    <PesanForm errors={form.errors} />
                    <button className={tombol + ' justify-self-start'} disabled={form.processing}>Kirim pengaduan</button>
                </form>
            </PanelOperasional>}
            <PanelOperasional title={detail ? 'Pengaduan Warga' : warga ? 'Pengaduan Saya' : 'Daftar Pengaduan RT'}>
                {!detail && <form className="grid items-end gap-2 sm:grid-cols-[minmax(0,16rem)_auto] sm:justify-start" onSubmit={(e) => { e.preventDefault(); filter.get(tujuan, { preserveScroll: true }); }}>
                    <Pilihan label="Status pengaduan" value={filter.data.status} onChange={(v) => filter.setData('status', v)}>
                        <option value="">Semua status</option>
                        {Object.entries(label).map(([key, nama]) => <option key={key} value={key}>{nama}</option>)}
                    </Pilihan>
                    <button className={tombolRingan} disabled={filter.processing}>Terapkan filter</button>
                </form>}
                {!pengaduan.data.length && <p className="text-sm">Belum ada pengaduan untuk ditampilkan.</p>}
                {pengaduan.data.map((item) => <Entri key={item.id + item.status} item={item} warga={warga} detail={detail} />)}
                <HalamanDaftar daftar={pengaduan} />
            </PanelOperasional>
            {!warga && <Link href={detail ? tujuan : '/bendahara/operasional'} className={tombolRingan + ' justify-self-start'}>{detail ? 'Kembali ke daftar pengaduan' : 'Kembali ke Operasional RT'}</Link>}
        </div>
    );
}
Pengaduan.layout = (page) => <AppLayout>{page}</AppLayout>;
