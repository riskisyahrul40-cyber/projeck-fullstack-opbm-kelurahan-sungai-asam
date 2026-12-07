import AppLayout from '@/Layouts/AppLayout';
import Pilihan from '@/Components/Pilihan';
import { HalamanDaftar, JudulOperasional, PanelOperasional, kontrol, tombol, tombolRingan } from '@/Components/PanelOperasional';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const label = { LUNAS: 'Lunas', ALL: 'Semua status', PENDING: 'Menunggu', MENUNGGU: 'Menunggu', SELISIH: 'Selisih nominal', GAGAL: 'Gagal dikonfirmasi' };
const rupiah = (nilai) => nilai === null ? '—' : 'Rp ' + nilai.toLocaleString('id-ID', { maximumFractionDigits: 2 });

export default function Rekonsiliasi({ transaksi, bulan, status }) {
    const form = useForm({ bulan, status });
    const [memeriksa, setMemeriksa] = useState(null);

    return (
        <div className="grid gap-5 pb-10 text-emerald-950">
            <Head title="Rekonsiliasi Midtrans" />
            <JudulOperasional title="Rekonsiliasi Pembayaran">
                <p className="text-sm text-white/80">Cocokkan nominal dan status tagihan dengan data Midtrans.</p>
            </JudulOperasional>
            <PanelOperasional title="Filter transaksi">
                <form className="grid items-end gap-3 sm:grid-cols-3" onSubmit={(event) => { event.preventDefault(); form.get('/bendahara/rekonsiliasi', { preserveScroll: true }); }}>
                    <label className="grid min-w-0 gap-1 text-xs font-bold">Periode iuran
                        <input type="month" required value={form.data.bulan} onChange={(e) => form.setData('bulan', e.target.value)} className={kontrol} />
                    </label>
                    <Pilihan label="Status pemeriksaan" value={form.data.status} onChange={(v) => form.setData('status', v)}>
                        {['ALL', 'PENDING', 'LUNAS', 'SELISIH', 'GAGAL'].map((key) => <option key={key} value={key}>{label[key]}</option>)}
                    </Pilihan>
                    <button type="submit" disabled={form.processing} className={tombol}>Terapkan filter</button>
                </form>
            </PanelOperasional>
            <PanelOperasional title="Transaksi Midtrans">
                {!transaksi.data.length && <p className="text-sm">Tidak ada transaksi yang sesuai dengan filter.</p>}
                <ul className="grid gap-3">
                    {transaksi.data.map((item) => (
                        <li key={item.id} className="grid min-w-0 gap-3 rounded-2xl border border-emerald-950/10 p-4 lg:grid-cols-[minmax(0,1fr)_2fr_auto] lg:items-center">
                            <div className="min-w-0">
                                <h3 className="break-words font-bold">{item.nama}</h3>
                                <p className="break-all text-xs text-emerald-950/70">{item.order}</p>
                                <p className="mt-1 text-sm font-bold">{label[item.status]} · OPBM {item.status_iuran}</p>
                            </div>
                            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm md:grid-cols-3">
                                {[['Tagihan', rupiah(item.tagihan)], ['Midtrans', rupiah(item.midtrans)], ['Selisih', rupiah(item.midtrans === null ? null : item.midtrans - item.tagihan)]].map(([judul, nilai]) => (
                                    <div key={judul}><dt className="text-xs text-emerald-950/75">{judul}</dt><dd className="break-words font-bold">{nilai}</dd></div>
                                ))}
                                <div className="col-span-2 md:col-span-3">
                                    <dt className="text-xs text-emerald-950/75">Pemeriksaan terakhir</dt>
                                    <dd>{item.diperiksa_pada ? item.diperiksa_pada + ' WIB · ' + item.pemeriksa : 'Belum diperiksa melalui panel'}</dd>
                                </div>
                            </dl>
                            <button type="button" className={tombolRingan} disabled={memeriksa !== null} onClick={() => {
                                setMemeriksa(item.id);
                                router.post('/bendahara/rekonsiliasi/' + item.id, {}, { preserveScroll: true, onFinish: () => setMemeriksa(null) });
                            }}>{memeriksa === item.id ? 'Memeriksa…' : 'Periksa status'}</button>
                        </li>
                    ))}
                </ul>
                <HalamanDaftar daftar={transaksi} />
            </PanelOperasional>
            <Link href="/bendahara/operasional" className={tombolRingan + ' justify-self-start'}>Kembali ke Operasional RT</Link>
        </div>
    );
}

Rekonsiliasi.layout = (page) => <AppLayout>{page}</AppLayout>;
