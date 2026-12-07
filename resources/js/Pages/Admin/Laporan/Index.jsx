import Pilihan from '@/Components/Pilihan';
import AppLayout from '@/Layouts/AppLayout';
import TabelSetoranRt, { rupiahSetoran } from '@/Components/TabelSetoranRt';
import { Head, useForm } from '@inertiajs/react';

const panel = 'min-w-0 rounded-3xl border border-emerald-950/10 bg-white';
const kontrol = 'block h-11 w-full min-w-0 max-w-full rounded-xl border border-emerald-950/25 bg-white px-3 text-sm text-emerald-950 focus:border-emerald-700 focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-emerald-700';
const tombol = 'inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';
const tombolUtama = tombol + ' bg-emerald-700 text-white hover:bg-emerald-950';

export default function AdminLaporanIndex({ summary, rts, filters, status_labels }) {
    const form = useForm({ bulan: filters.bulan, rt_id: filters.rt_id || '', status: filters.status });
    const query = new URLSearchParams({ bulan: filters.bulan, status: filters.status });
    if (filters.rt_id) query.set('rt_id', filters.rt_id);

    const statistik = [
        ['Total RT', summary.total_rt],
        ['Total KK / Unit', summary.total_kk],
        ['Total Warga', summary.total_warga],
        ['Setoran diterima', rupiahSetoran(summary.total_setoran)],
    ];

    function terapkanFilter(event) {
        event.preventDefault();
        form.get('/admin/laporan', { preserveScroll: true, preserveState: 'errors' });
    }

    return (
        <div className="mx-auto grid max-w-7xl gap-5 pb-8 text-emerald-950 md:gap-6 md:pb-12">
            <Head title="Laporan Paguyuban" />
            <header className="min-w-0 rounded-[2rem] bg-emerald-950 p-5 text-white sm:p-7 lg:px-9">
                <h1 className="text-2xl font-black tracking-tight md:text-4xl">Laporan Paguyuban</h1>
                <p className="mt-2 break-words text-sm text-white/80">{summary.bulan_label} · {summary.rt_label} · {summary.status_label}</p>
            </header>

            <section aria-labelledby="filter-laporan" className={panel + ' grid gap-4 p-4 sm:p-5'}>
                <h2 id="filter-laporan" className="text-lg font-extrabold">Filter Laporan</h2>
                <form onSubmit={terapkanFilter} className="grid min-w-0 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1.2fr)_auto] lg:gap-4">
                    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                        Periode
                        <input type="month" required value={form.data.bulan} onChange={(event) => form.setData('bulan', event.target.value)} className={kontrol} />
                    </label>
                    <Pilihan
                        label="RT"
                        value={form.data.rt_id}
                        onChange={(nilai) => form.setData('rt_id', nilai)}
                    >
                        <option value="">Semua RT</option>
                        {rts.map((rt) => <option value={rt.id} key={rt.id}>{rt.nama_rt}</option>)}
                    </Pilihan>
                    <Pilihan
                        label="Status setoran"
                        value={form.data.status}
                        onChange={(nilai) => form.setData('status', nilai)}
                    >
                        {Object.entries(status_labels).map(([status, label]) => <option value={status} key={status}>{label}</option>)}
                    </Pilihan>
                    <button type="submit" disabled={form.processing} className={tombolUtama + ' mt-1 w-full disabled:opacity-50 sm:mt-0 lg:w-auto'}>
                        {form.processing ? 'Memuat…' : 'Terapkan filter'}
                    </button>
                    {Object.keys(form.errors).length > 0 && (
                        <ul role="alert" className="grid gap-1 rounded-xl border border-emerald-950/20 bg-emerald-700/5 p-3 text-sm font-medium sm:col-span-full">
                            {Object.entries(form.errors).map(([field, message]) => <li key={field}>{message}</li>)}
                        </ul>
                    )}
                </form>
            </section>

            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {statistik.map(([label, nilai]) => (
                    <div key={label} className="grid min-w-0 content-start gap-1 rounded-2xl border border-emerald-950/10 bg-white p-4 last:bg-emerald-700/5 sm:p-5">
                        <dt className="text-xs font-semibold text-emerald-950/80 sm:text-sm">{label}</dt>
                        <dd className="break-words text-xl font-black leading-tight tabular-nums sm:text-2xl">{nilai}</dd>
                    </div>
                ))}
            </dl>

            <section aria-labelledby="setoran-per-rt" className={panel + ' overflow-hidden'}>
                <div className="grid gap-3 border-b border-emerald-950/10 p-4 sm:flex sm:items-center sm:justify-between sm:p-5">
                    <div>
                        <h2 id="setoran-per-rt" className="text-lg font-extrabold">Setoran per RT</h2>
                        <p className="mt-1 text-xs text-emerald-950/75">Unduhan mengikuti filter yang sudah diterapkan.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <a href={'/admin/laporan/export-pdf?' + query} className={tombolUtama}>Unduh PDF</a>
                        <a href={'/admin/laporan/export-excel?' + query} className={tombol + ' border border-emerald-700 text-emerald-700 hover:bg-emerald-700/5'}>Unduh Excel</a>
                    </div>
                </div>
                <TabelSetoranRt rows={summary.rts} />
            </section>
        </div>
    );
}

AdminLaporanIndex.layout = (page) => <AppLayout>{page}</AppLayout>;
