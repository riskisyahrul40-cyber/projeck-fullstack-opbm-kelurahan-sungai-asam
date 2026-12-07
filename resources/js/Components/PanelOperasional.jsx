import { Link } from '@inertiajs/react';

export const kontrol = 'block min-h-11 w-full min-w-0 rounded-xl border border-emerald-950/20 bg-white px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-emerald-700';
export const tombol = 'inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-950 disabled:opacity-50';
export const tombolRingan = 'inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-950/15 bg-white px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50';

export function JudulOperasional({ title, children }) {
    return (
        <header className="grid gap-3 rounded-[2rem] bg-emerald-950 p-5 text-white sm:p-7">
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
            {children}
        </header>
    );
}

export function PanelOperasional({ title, children }) {
    return (
        <section className="grid min-w-0 gap-4 rounded-3xl border border-emerald-950/10 bg-white p-4 sm:p-6">
            <h2 className="text-lg font-extrabold">{title}</h2>
            {children}
        </section>
    );
}

export function PesanForm({ errors }) {
    const pesan = Object.values(errors);
    return pesan.length > 0 && (
        <ul role="alert" className="grid gap-1 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-950">
            {pesan.map((isi, index) => <li key={index}>{isi}</li>)}
        </ul>
    );
}

export function HalamanDaftar({ daftar }) {
    return (daftar.prev_page_url || daftar.next_page_url) && (
        <nav aria-label="Halaman daftar" className="flex flex-wrap gap-2">
            {daftar.prev_page_url && <Link href={daftar.prev_page_url} preserveScroll className={tombolRingan}>Sebelumnya</Link>}
            {daftar.next_page_url && <Link href={daftar.next_page_url} preserveScroll className={tombolRingan}>Berikutnya</Link>}
        </nav>
    );
}
