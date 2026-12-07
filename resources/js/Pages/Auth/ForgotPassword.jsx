import { Head, Link } from '@inertiajs/react';

export default function ForgotPassword() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
            <Head title="Lupa Kata Sandi — OPBM" />
            <section className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-lg sm:p-12">
                <h1 className="text-3xl font-bold text-slate-900">Lupa Kata Sandi?</h1>
                <p className="mt-4 text-slate-600">
                    Hubungi Bendahara atau Ketua RT untuk memulihkan akun warga. Pengurus RT dapat
                    meminta bantuan Ketua RT, dan Ketua RT dapat menghubungi pengurus Paguyuban.
                    Pengurus Paguyuban dapat menghubungi administrator sistem.
                </p>
                <p className="mt-3 text-slate-600">
                    Pengurus akan memeriksa identitas Anda sebelum membantu mengatur ulang kata sandi.
                    Setelah masuk kembali, ubah kata sandi sementara di menu Profil.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link href="/login" className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">
                        Kembali ke Login
                    </Link>
                    <Link href="/help" className="font-semibold text-emerald-800 underline">
                        Panduan dan Bantuan
                    </Link>
                </div>
            </section>
        </main>
    );
}
