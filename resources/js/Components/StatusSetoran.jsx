export const labelStatusSetoran = {
    ALL: 'Semua status',
    BELUM_SETOR: 'Belum setor',
    MENUNGGU: 'Menunggu verifikasi',
    DITERIMA: 'Diterima',
    DITOLAK: 'Ditolak',
};

const warnaStatus = {
    BELUM_SETOR: 'border-slate-200 bg-slate-50 text-slate-700',
    MENUNGGU: 'border-amber-200 bg-amber-50 text-amber-900',
    DITERIMA: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    DITOLAK: 'border-rose-200 bg-rose-50 text-rose-900',
};

export default function StatusSetoran({ status, netral = false, label }) {
    const warna = netral
        ? 'border-emerald-700/20 bg-emerald-700/10 text-emerald-950'
        : warnaStatus[status] || warnaStatus.BELUM_SETOR;

    return (
        <span className={'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ' + warna}>
            {label ?? (labelStatusSetoran[status] || status)}
        </span>
    );
}
