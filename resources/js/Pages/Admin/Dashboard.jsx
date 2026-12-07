import Pilihan from '@/Components/Pilihan';
import AppLayout from '@/Layouts/AppLayout';
import { labelStatusSetoran } from '@/Components/StatusSetoran';
import TabelSetoranRt, { rupiahSetoran } from '@/Components/TabelSetoranRt';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

const tindakLanjut = [
    ['MENUNGGU', '/admin/setoran'],
    ['DITOLAK', '/admin/setoran'],
    ['BELUM_SETOR', '/admin/laporan'],
    ['DITERIMA', '/admin/setoran'],
];

const panel = 'min-w-0 rounded-3xl border border-emerald-950/10 bg-white';
const tautanHero = 'inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export default function AdminDashboard({ statistik, status_setoran, grafik_kas, aktivitas, bulan, bulan_label }) {
    const [status, setStatus] = useState('ALL');
    const [semuaAktivitas, setSemuaAktivitas] = useState(false);
    const rows = status === 'ALL' ? status_setoran : status_setoran.filter((rt) => rt.status === status);
    const maksimum = Math.max(1, ...grafik_kas.map((item) => Number(item.kas)));
    const peringkat = status_setoran.filter((rt) => rt.status === 'DITERIMA')
        .sort((kiri, kanan) => kanan.nominal_diterima - kiri.nominal_diterima).slice(0, 3);
    const ringkasan = [
        ['RT aktif', statistik.total_rt_aktif, 'dari ' + statistik.total_rt + ' RT'],
        ['KK / Unit', statistik.total_keluarga],
        ['Warga', statistik.total_warga],
    ];

    return (
        <div className="mx-auto grid max-w-7xl gap-5 pb-8 text-emerald-950 md:gap-6 md:pb-12">
            <Head title="Dashboard Paguyuban" />

            <header className="grid min-w-0 gap-5 rounded-[2rem] bg-emerald-950 p-5 text-white sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] md:items-center lg:px-9">
                <div className="grid min-w-0 gap-4">
                    <div>
                        <p className="text-sm font-medium text-white/80">OPBM Kota Jambi · {bulan_label}</p>
                        <h1 className="mt-2 text-2xl font-black tracking-tight md:text-4xl">Dashboard Paguyuban</h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href={'/admin/laporan?bulan=' + bulan} className={tautanHero + ' bg-emerald-700 text-white hover:bg-emerald-700/80'}>Lihat laporan</Link>
                        <Link href="/admin/rt" className={tautanHero + ' border border-white/30 text-white hover:bg-white/10'}>Kelola RT</Link>
                    </div>
                </div>
                <dl className="grid min-w-0 gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 sm:p-5">
                    <div className="min-w-0">
                        <dt className="text-sm font-medium text-white/80">Setoran diterima bulan ini</dt>
                        <dd className="mt-1 break-words text-2xl font-black tabular-nums sm:text-3xl">{rupiahSetoran(statistik.kas_bulan_ini)}</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-white/20 pt-3">
                        <dt className="text-xs text-white/80">Total setoran diterima</dt>
                        <dd className="break-words text-sm font-bold tabular-nums">{rupiahSetoran(statistik.kas_total)}</dd>
                    </div>
                </dl>
            </header>

            <dl className={panel + ' grid grid-cols-3 divide-x divide-emerald-950/10'}>
                {ringkasan.map(([label, angka, keterangan]) => (
                    <div key={label} className="grid min-w-0 content-start gap-1 px-3 py-4 sm:px-5">
                        <dt className="text-xs font-semibold text-emerald-950/80 sm:text-sm">{label}</dt>
                        <dd className="break-words text-xl font-black leading-tight tabular-nums sm:text-2xl">{angka}</dd>
                        {keterangan && <dd className="text-xs text-emerald-950/75">{keterangan}</dd>}
                    </div>
                ))}
            </dl>

            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
                <section aria-labelledby="tindak-lanjut" className={panel + ' grid content-start gap-2 p-4 sm:p-5'}>
                    <h2 id="tindak-lanjut" className="px-1 text-lg font-extrabold">Tindak Lanjut Setoran</h2>
                    <ul className="divide-y divide-emerald-950/10">
                        {tindakLanjut.map(([kode, tujuan]) => (
                            <li key={kode}>
                                <Link href={tujuan + '?bulan=' + bulan + '&status=' + kode} className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-xl px-2 py-2 text-sm hover:bg-emerald-700/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700">
                                    <span className="font-semibold">{labelStatusSetoran[kode]}</span>
                                    <span className={'whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ' + (kode === 'MENUNGGU' ? 'bg-emerald-700 text-white' : 'bg-emerald-700/10 text-emerald-950')}>
                                        {status_setoran.filter((rt) => rt.status === kode).length} RT
                                    </span>
                                    <span aria-hidden="true" className="text-emerald-700">›</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="tren-setoran" className={panel + ' grid content-start gap-3 p-4 sm:p-5'}>
                    <div>
                        <h2 id="tren-setoran" className="text-lg font-extrabold">Tren Setoran Diterima</h2>
                        <p className="text-xs text-emerald-950/75">6 bulan terakhir</p>
                    </div>
                    <ul className="grid gap-2.5">
                        {grafik_kas.map(({ bulan: label, kas }) => (
                            <li key={label} className="grid grid-cols-[5rem_minmax(0,1fr)_6.25rem] items-center gap-2 text-xs sm:grid-cols-[5rem_minmax(0,1fr)_8rem] sm:gap-3">
                                <span className="font-medium">{label}</span>
                                <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-emerald-700/10">
                                    <div className="h-full rounded-full bg-emerald-700" style={{ width: (Number(kas) / maksimum * 100) + '%' }} />
                                </div>
                                <strong className="min-w-0 break-words text-right tabular-nums">{rupiahSetoran(kas)}</strong>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section aria-labelledby="status-setoran-rt" className={panel + ' overflow-hidden'}>
                <div className="grid gap-3 border-b border-emerald-950/10 p-4 sm:flex sm:items-end sm:justify-between sm:p-5">
                    <div>
                        <h2 id="status-setoran-rt" className="text-lg font-extrabold">Status Setoran per RT</h2>
                        <p className="mt-1 text-xs text-emerald-950/75">Target iuran Pelaku Usaha mengikuti tarif KK RT.</p>
                    </div>
                    <Pilihan
                        label="Status setoran"
                        value={status}
                        onChange={setStatus}
                        className="sm:w-52"
                    >
                        {Object.entries(labelStatusSetoran).map(([kode, label]) => <option value={kode} key={kode}>{label}</option>)}
                    </Pilihan>
                </div>
                <TabelSetoranRt rows={rows} tampilkanTarget />
            </section>

            <div className="grid items-start gap-5 md:grid-cols-2 md:gap-6">
                <section aria-labelledby="aktivitas-setoran" className={panel + ' grid gap-2 p-4 sm:p-5'}>
                    <h2 id="aktivitas-setoran" className="text-lg font-extrabold">Aktivitas Setoran</h2>
                    {aktivitas.length ? (
                        <>
                            <ul id="daftar-aktivitas-setoran" className="divide-y divide-emerald-950/10">
                                {(semuaAktivitas ? aktivitas : aktivitas.slice(0, 4)).map((item) => (
                                    <li key={item.href} className="grid gap-1 py-2.5 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                        <Link href={item.href} className="break-words font-semibold text-emerald-700 hover:underline">{item.judul}</Link>
                                        <span className="text-xs text-emerald-950/75">{item.waktu}</span>
                                    </li>
                                ))}
                            </ul>
                            {aktivitas.length > 4 && (
                                <button type="button" aria-expanded={semuaAktivitas} aria-controls="daftar-aktivitas-setoran" onClick={() => setSemuaAktivitas(!semuaAktivitas)} className="min-h-11 justify-self-start rounded-full border border-emerald-950/20 px-4 text-sm font-bold text-emerald-700 hover:bg-emerald-700/5">
                                    {semuaAktivitas ? 'Ringkas aktivitas' : 'Lihat semua aktivitas'}
                                </button>
                            )}
                        </>
                    ) : <p className="text-sm text-emerald-950/75">Belum ada aktivitas setoran.</p>}
                </section>

                <section aria-labelledby="penerimaan-tertinggi" className={panel + ' grid gap-2 p-4 sm:p-5'}>
                    <h2 id="penerimaan-tertinggi" className="text-lg font-extrabold">Penerimaan Tertinggi Bulan Ini</h2>
                    {peringkat.length ? (
                        <ol className="divide-y divide-emerald-950/10">
                            {peringkat.map((rt) => (
                                <li key={rt.id} className="grid grid-cols-2 items-baseline gap-3 py-2.5 text-sm">
                                    <Link href={'/admin/setoran/' + rt.setoran_id} className="break-words font-semibold text-emerald-700 hover:underline">{rt.nama_rt}</Link>
                                    <strong className="break-words text-right tabular-nums">{rupiahSetoran(rt.nominal_diterima)}</strong>
                                </li>
                            ))}
                        </ol>
                    ) : <p className="text-sm text-emerald-950/75">Belum ada setoran yang diterima bulan ini.</p>}
                </section>
            </div>
        </div>
    );
}

AdminDashboard.layout = (page) => <AppLayout>{page}</AppLayout>;
