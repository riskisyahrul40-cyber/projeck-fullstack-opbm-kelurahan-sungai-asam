import { Link } from '@inertiajs/react';
import StatusSetoran from './StatusSetoran';

export const rupiahSetoran = (nilai) => nilai == null ? '—' : 'Rp ' + Number(nilai).toLocaleString('id-ID', { maximumFractionDigits: 2 });

function tujuanRt(rt) {
    return rt.setoran_id ? '/admin/setoran/' + rt.setoran_id : '/admin/rt/' + rt.id;
}

function DaftarSetoranRt({ rows, tampilkanTarget }) {
    if (!rows.length) {
        return <p className="px-4 py-8 text-center text-sm text-emerald-950/75 xl:hidden">Tidak ada data RT untuk filter ini.</p>;
    }

    return (
        <ul className="divide-y divide-emerald-950/10 xl:hidden">
            {rows.map((rt) => {
                const rincian = [
                    ...(tampilkanTarget ? [
                        ['Target iuran', rupiahSetoran(rt.target)],
                        ['Pelaku usaha', rt.total_usaha],
                    ] : []),
                    ['Diajukan', rupiahSetoran(rt.total_disetor)],
                    ['Diterima', rupiahSetoran(rt.nominal_diterima)],
                    ['Selisih', rupiahSetoran(rt.selisih)],
                    ['Waktu setor (WIB)', rt.tgl_setor || '—'],
                ];

                return (
                    <li key={rt.id}>
                        <details className="group">
                            <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_minmax(0,8.5rem)_auto] items-center gap-2 px-4 py-3 hover:bg-emerald-700/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700 sm:px-5 [&::-webkit-details-marker]:hidden">
                                <span className="min-w-0 break-words">
                                    <strong className="block text-sm">{rt.nama_rt}</strong>
                                    <span className="block text-xs text-emerald-950/75">{rt.ketua}</span>
                                </span>
                                <span className="justify-self-end"><StatusSetoran status={rt.status} netral /></span>
                                <span aria-hidden="true" className="text-lg leading-none text-emerald-700 group-open:rotate-90">›</span>
                            </summary>
                            <div className="grid gap-3 bg-emerald-700/5 px-4 pb-4 pt-3 sm:px-5">
                                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                                    {rincian.map(([label, nilai]) => (
                                        <div key={label} className="min-w-0">
                                            <dt className="text-xs text-emerald-950/75">{label}</dt>
                                            <dd className="break-words font-semibold tabular-nums">{nilai}</dd>
                                        </div>
                                    ))}
                                </dl>
                                <Link href={tujuanRt(rt)} className="inline-flex min-h-11 items-center justify-self-start rounded-full border border-emerald-700 px-4 text-sm font-bold text-emerald-700 hover:bg-emerald-700/10">
                                    {rt.setoran_id ? 'Detail setoran' : 'Detail RT'}
                                </Link>
                            </div>
                        </details>
                    </li>
                );
            })}
        </ul>
    );
}

export default function TabelSetoranRt({ rows, tampilkanTarget = false }) {
    const kolom = ['RT / Ketua', ...(tampilkanTarget ? ['Target iuran'] : []), 'Diajukan', 'Diterima', 'Selisih', 'Status', 'Waktu setor (WIB)'];

    return (
        <>
        <DaftarSetoranRt rows={rows} tampilkanTarget={tampilkanTarget} />
        <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-sm">
                <thead className="bg-emerald-700/5 text-xs text-emerald-950">
                    <tr>{kolom.map((label) => <th key={label} scope="col" className="whitespace-nowrap px-5 py-3">{label}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10">
                    {rows.map((rt) => (
                        <tr key={rt.id} className="hover:bg-emerald-700/5">
                            <td className="px-5 py-3">
                                <Link href={tujuanRt(rt)} className="font-bold text-emerald-700 hover:underline">{rt.nama_rt}</Link>
                                <p className="text-xs text-emerald-950/70">{rt.ketua}</p>
                            </td>
                            {tampilkanTarget && <td className="whitespace-nowrap px-5 py-3">{rupiahSetoran(rt.target)}<p className="text-xs text-emerald-950/70">{rt.total_usaha} pelaku usaha</p></td>}
                            <td className="whitespace-nowrap px-5 py-3">{rupiahSetoran(rt.total_disetor)}</td>
                            <td className="whitespace-nowrap px-5 py-3 font-bold">{rupiahSetoran(rt.nominal_diterima)}</td>
                            <td className="whitespace-nowrap px-5 py-3">{rupiahSetoran(rt.selisih)}</td>
                            <td className="px-5 py-3"><StatusSetoran status={rt.status} netral /></td>
                            <td className="whitespace-nowrap px-5 py-3">{rt.tgl_setor || '—'}</td>
                        </tr>
                    ))}
                    {!rows.length && <tr><td colSpan={kolom.length} className="px-5 py-12 text-center text-emerald-950/70">Tidak ada data RT untuk filter ini.</td></tr>}
                </tbody>
            </table>
        </div>
        </>
    );
}
