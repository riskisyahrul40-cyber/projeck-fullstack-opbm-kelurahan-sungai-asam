import { router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const tampilan = {
    success: { judul: 'Berhasil', warna: 'border-emerald-300 bg-emerald-50 text-emerald-950', tanda: '✓' },
    error: { judul: 'Belum berhasil', warna: 'border-rose-300 bg-rose-50 text-rose-950', tanda: '!' },
    warning: { judul: 'Perhatian', warna: 'border-amber-300 bg-amber-50 text-amber-950', tanda: '!' },
    info: { judul: 'Informasi', warna: 'border-sky-300 bg-sky-50 text-sky-950', tanda: 'i' },
};
const metodePerubahan = ['post', 'put', 'patch', 'delete'];

export default function HasilTindakan() {
    const hasilBaru = usePage().flash?.hasilTindakan;
    const [hasil, setHasil] = useState(null);
    const [jeda, setJeda] = useState(false);

    useEffect(() => {
        if (hasilBaru) setHasil(hasilBaru);
    }, [hasilBaru]);

    useEffect(() => {
        const lepasValidasi = router.on('error', ({ detail }) => {
            const pesan = Object.values(detail.errors).flat()
                .find((nilai) => typeof nilai === 'string' && nilai.trim());
            setHasil({ jenis: 'error', pesan: pesan || 'Periksa isian yang ditandai, lalu coba lagi.' });
        });
        const lepasRespons = router.on('invalid', ({ detail: { response } }) => {
            if (!metodePerubahan.includes(response.config?.method) || response.status < 400) return;

            const pesan = {
                403: 'Anda tidak memiliki izin untuk tindakan ini.',
                419: 'Sesi Anda sudah berakhir. Muat ulang halaman sebelum mencoba lagi.',
            }[response.status] || 'Hasil perubahan belum bisa dikonfirmasi. Periksa data sebelum mencoba lagi.';
            setHasil({ jenis: 'error', pesan });
            return false;
        });
        const lepasKoneksi = router.on('exception', ({ detail: { exception } }) => {
            if (!exception.isAxiosError || exception.response || !metodePerubahan.includes(exception.config?.method)) return;

            setHasil({
                jenis: 'error',
                pesan: 'Koneksi ke server terputus. Periksa data sebelum mengirim ulang.',
            });
            return false;
        });

        return () => {
            lepasValidasi();
            lepasRespons();
            lepasKoneksi();
        };
    }, []);

    useEffect(() => {
        if (!hasil || jeda || !['success', 'info'].includes(hasil.jenis)) return;

        const timer = window.setTimeout(() => setHasil(null), 5000);
        return () => window.clearTimeout(timer);
    }, [hasil, jeda]);

    if (!hasil) return null;

    const { judul, warna, tanda } = tampilan[hasil.jenis] ?? tampilan.info;
    return (
        <div
            className={`fixed inset-x-4 top-20 z-[80] flex items-start gap-3 rounded-2xl border p-4 shadow-lg sm:left-auto sm:right-6 sm:w-96 ${warna}`}
            onMouseEnter={() => setJeda(true)}
            onMouseLeave={() => setJeda(false)}
            onFocus={() => setJeda(true)}
            onBlur={() => setJeda(false)}
        >
            <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/80 font-black">{tanda}</span>
            <div role={hasil.jenis === 'error' ? 'alert' : 'status'} className="min-w-0 flex-1">
                <p className="text-sm font-bold">{judul}</p>
                <p className="mt-0.5 break-words text-sm">{hasil.pesan}</p>
            </div>
            <button
                type="button"
                aria-label="Tutup pesan"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-lg hover:bg-white/80"
                onClick={() => {
                    setHasil(null);
                    setJeda(false);
                }}
            >
                <span aria-hidden="true">×</span>
            </button>
        </div>
    );
}
