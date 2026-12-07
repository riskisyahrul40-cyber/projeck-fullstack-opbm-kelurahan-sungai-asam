import { router } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 2,
});
const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });

export default function Notifikasi({ endpoint = '/warga/notifikasi', onTindakLanjut }) {
    const panelId = useId();
    const container = useRef(null);
    const lonceng = useRef(null);
    const [terbuka, setTerbuka] = useState(false);
    const [halaman, setHalaman] = useState(1);
    const [ringkasan, setRingkasan] = useState(null);
    const [gagal, setGagal] = useState(false);
    const [sedangBuka, setSedangBuka] = useState(null);
    const [pembaruan, setPembaruan] = useState(0);

    useEffect(() => {
        if (!onTindakLanjut) return;
        return router.on('navigate', () => setPembaruan((sebelumnya) => sebelumnya + 1));
    }, [onTindakLanjut]);

    useEffect(() => {
        const controller = new AbortController();
        let berjalan = false;

        async function muat() {
            if (berjalan || document.visibilityState === 'hidden') return;
            berjalan = true;
            try {
                const response = await fetch(`${endpoint}?page=${halaman}`, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error('Notifikasi gagal dimuat');
                const data = await response.json();
                if (!controller.signal.aborted) {
                    setRingkasan({ ...data, halaman });
                    setGagal(false);
                    if (data.tindak_lanjut) onTindakLanjut?.(data.tindak_lanjut);
                }
            } catch {
                if (!controller.signal.aborted) setGagal(true);
            } finally {
                berjalan = false;
            }
        }

        muat();
        const interval = window.setInterval(muat, 15000);
        document.addEventListener('visibilitychange', muat);
        return () => {
            controller.abort();
            window.clearInterval(interval);
            document.removeEventListener('visibilitychange', muat);
        };
    }, [endpoint, halaman, terbuka, pembaruan, onTindakLanjut]);

    useEffect(() => {
        if (!terbuka) return;
        function tutupDariLuar(event) {
            if (!container.current?.contains(event.target)) {
                setTerbuka(false);
                setHalaman(1);
            }
        }
        function tutupDenganEscape(event) {
            if (event.key === 'Escape') {
                setTerbuka(false);
                setHalaman(1);
                lonceng.current?.focus();
            }
        }
        document.addEventListener('pointerdown', tutupDariLuar);
        document.addEventListener('keydown', tutupDenganEscape);
        return () => {
            document.removeEventListener('pointerdown', tutupDariLuar);
            document.removeEventListener('keydown', tutupDenganEscape);
        };
    }, [terbuka]);

    function bukaNotifikasi(id) {
        setSedangBuka(id);
        router.post(`${endpoint}/${id}/buka`, {}, {
            onSuccess: () => {
                setTerbuka(false);
                setHalaman(1);
            },
            onFinish: () => {
                setSedangBuka(null);
                setPembaruan((sebelumnya) => sebelumnya + 1);
            },
        });
    }

    const belumDibaca = ringkasan?.belum_dibaca ?? 0;
    const tersedia = ringkasan?.halaman === halaman;

    return (
        <div ref={container} className="relative">
            <button
                ref={lonceng}
                type="button"
                aria-label={belumDibaca ? `Notifikasi, ${belumDibaca} belum dibaca` : 'Notifikasi'}
                aria-expanded={terbuka}
                aria-controls={terbuka ? panelId : undefined}
                onClick={() => {
                    setTerbuka(!terbuka);
                    setHalaman(1);
                }}
                className="relative grid h-11 w-11 place-items-center rounded-full border border-emerald-950/10 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
            >
                <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" />
                </svg>
                {belumDibaca > 0 && (
                    <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full bg-emerald-700 px-1 text-center text-[10px] font-bold leading-5 text-white ring-2 ring-white">
                        {belumDibaca > 99 ? '99+' : belumDibaca}
                    </span>
                )}
            </button>

            {terbuka && (
                <section id={panelId} aria-label="Riwayat notifikasi" className="fixed inset-x-3 top-20 z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl border border-emerald-950/10 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                    <h2 className="border-b border-emerald-950/10 px-4 py-3 font-bold text-emerald-950">Notifikasi</h2>
                    {gagal && (
                        <p role="status" className="px-4 py-3 text-sm text-rose-800">Notifikasi gagal dimuat. Coba buka kembali.</p>
                    )}
                    {!gagal && !tersedia && <p className="px-4 py-5 text-sm text-slate-600">Memuat notifikasi…</p>}
                    {tersedia && ringkasan.notifikasi.length === 0 && (
                        <p className="px-4 py-5 text-sm text-slate-600">Belum ada notifikasi.</p>
                    )}
                    {tersedia && ringkasan.notifikasi.length > 0 && (
                        <ul className="max-h-[60vh] divide-y divide-emerald-950/10 overflow-y-auto">
                            {ringkasan.notifikasi.map((item) => (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        disabled={sedangBuka !== null}
                                        onClick={() => bukaNotifikasi(item.id)}
                                        className={`block w-full px-4 py-3 text-left hover:bg-emerald-100/60 ${item.dibaca ? 'bg-white' : 'bg-emerald-50'}`}
                                    >
                                        <span className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                                            {!item.dibaca && <span title="Belum dibaca" className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />}
                                            {item.judul}
                                        </span>
                                        {item.jenis !== 'LAYANAN' && <span className="mt-1 block break-words text-sm text-emerald-900">{item.tagihan} · {rupiah.format(item.jumlah)}</span>}
                                        {item.catatan && <span className="mt-1 block break-words text-sm text-slate-700">{item.catatan}</span>}
                                        {item.jatuh_tempo && item.jenis !== 'TAGIHAN_DIBATALKAN' && (
                                            <span className="mt-1 block text-xs font-semibold text-slate-700">Jatuh tempo {item.jatuh_tempo}</span>
                                        )}
                                        <span className="mt-1 block text-xs text-slate-600">{item.periode && item.periode + ' · '}{tanggal.format(new Date(item.waktu))}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {tersedia && (halaman > 1 || ringkasan.ada_lagi) && (
                        <div className="flex justify-between border-t border-emerald-950/10 px-4 py-2 text-sm font-semibold text-emerald-800">
                            <button type="button" disabled={halaman === 1} onClick={() => setHalaman(halaman - 1)} className="min-h-11 px-2 disabled:opacity-40">Lebih baru</button>
                            <button type="button" disabled={!ringkasan.ada_lagi} onClick={() => setHalaman(halaman + 1)} className="min-h-11 px-2 disabled:opacity-40">Lebih lama</button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
