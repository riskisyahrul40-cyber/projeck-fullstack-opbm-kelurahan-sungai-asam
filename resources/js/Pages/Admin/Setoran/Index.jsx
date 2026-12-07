import Pilihan from '@/Components/Pilihan';
import AppLayout from '@/Layouts/AppLayout';
import StatusSetoran, { labelStatusSetoran } from '@/Components/StatusSetoran';
import { Head, Link, useForm } from '@inertiajs/react';

const rupiah = (angka) => angka == null ? '—' : 'Rp ' + Number(angka).toLocaleString('id-ID', { maximumFractionDigits: 2 });

export default function AdminSetoranIndex({ setorans, rts, filters }) {
    const { data, setData, get } = useForm({ ...filters, rt_id: filters.rt_id ?? '' });

    function filter(event) {
        event.preventDefault();
        get('/admin/setoran', { preserveState: true, preserveScroll: true });
    }

    return (
        <>
            <Head title="Setoran RT" />
            <div className="space-y-5 text-emerald-950">
                <header className="rounded-3xl bg-emerald-950 px-6 py-7 text-white">
                    <h1 className="text-2xl font-extrabold md:text-3xl">Setoran RT</h1>
                    <p className="mt-2 text-sm text-emerald-100">Periksa bukti pengajuan dan catat nominal yang diterima.</p>
                </header>
                <form onSubmit={filter} className="grid items-end gap-3 rounded-2xl border border-emerald-950/10 bg-white p-4 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
                    <label className="min-w-0 text-sm font-semibold">Bulan
                        <input type="month" value={data.bulan} onChange={(e) => setData('bulan', e.target.value)}
                            className="mt-1 block w-full rounded-xl min-h-11 min-w-0 border border-emerald-950/20 bg-white px-3 text-sm focus:border-emerald-700" />
                    </label>
                    <Pilihan
                        label="RT"
                        value={data.rt_id}
                        onChange={(nilai) => setData('rt_id', nilai)}
                    >
                        <option value="">Semua RT</option>
                        {rts.map((rt) => <option key={rt.id} value={rt.id}>{rt.nama_rt}</option>)}
                    </Pilihan>
                    <Pilihan
                        label="Status"
                        value={data.status}
                        onChange={(nilai) => setData('status', nilai)}
                    >
                        {['ALL', 'MENUNGGU', 'DITERIMA', 'DITOLAK'].map((status) => (
                            <option value={status} key={status}>{labelStatusSetoran[status]}</option>
                        ))}
                    </Pilihan>
                    <button className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">Tampilkan</button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white">
                    <table role="table" className="opbm-tabel-kartu w-full min-w-[710px] text-left text-sm">
                        <caption className="sr-only">Daftar setoran RT</caption>
                        <thead role="rowgroup" className="bg-emerald-50 text-xs uppercase tracking-wide">
                            <tr role="row">
                                {['RT / Periode', 'Diajukan', 'Diterima', 'Status', 'Bukti', 'Aksi'].map((judul) => (
                                    <th role="columnheader" key={judul} scope="col" className="px-4 py-3">{judul}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody role="rowgroup" className="divide-y divide-emerald-950/10">
                            {setorans.data.length === 0 && (
                                <tr role="row"><td role="cell" colSpan={6} className="p-8 text-center text-slate-600">Tidak ada setoran yang sesuai dengan filter.</td></tr>
                            )}
                            {setorans.data.map((item) => (
                                <tr role="row" key={item.id}>
                                    <td role="cell" data-kolom="RT / Periode" className="p-4"><strong>{item.rt}</strong><span className="block text-xs text-slate-700">{item.bulan}</span></td>
                                    <td role="cell" data-kolom="Diajukan" className="p-4 whitespace-nowrap">{rupiah(item.total_disetor)}</td>
                                    <td role="cell" data-kolom="Diterima" className="p-4 whitespace-nowrap">
                                        {rupiah(item.nominal_aktual)}
                                        {item.selisih !== null && item.selisih !== 0 && <span className="block text-xs text-amber-900">Selisih {rupiah(item.selisih)}</span>}
                                    </td>
                                    <td role="cell" data-kolom="Status" className="p-4"><StatusSetoran status={item.status} /></td>
                                    <td role="cell" data-kolom="Bukti" className="p-4">{item.ada_bukti ? 'Tersedia' : 'Belum ada'}</td>
                                    <td role="cell" data-kolom="Aksi" className="p-4">
                                        <Link href={'/admin/setoran/' + item.id} className="font-semibold text-emerald-800 underline">
                                            {item.status === 'MENUNGGU' ? 'Periksa' : 'Detail'}
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {(setorans.prev_page_url || setorans.next_page_url) && (
                    <nav aria-label="Halaman setoran" className="flex gap-4 text-sm font-semibold">
                        {setorans.prev_page_url && <Link href={setorans.prev_page_url}>Sebelumnya</Link>}
                        {setorans.next_page_url && <Link href={setorans.next_page_url}>Berikutnya</Link>}
                    </nav>
                )}
            </div>
        </>
    );
}

AdminSetoranIndex.layout = (page) => <AppLayout>{page}</AppLayout>;
