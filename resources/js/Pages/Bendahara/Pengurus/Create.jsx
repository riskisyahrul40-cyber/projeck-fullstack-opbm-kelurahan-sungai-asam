import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

export default function Placeholder() {
    const handleBack = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
        }
    };

    return (
        <>
            <Head title="Halaman Dalam Pengembangan" />
            <div className="max-w-3xl mx-auto py-8 text-emerald-950 font-sans antialiased">
                <div className="bg-white rounded-3xl shadow-xs border border-emerald-950/10 overflow-hidden">
                    <div className="bg-emerald-950 px-6 py-4 text-white flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-200 uppercase tracking-wider">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            Informasi Modul
                        </span>
                        <span className="text-[11px] font-bold bg-white/10 border border-white/15 px-3 py-0.5 rounded-full text-emerald-200">
                            Segera Hadir
                        </span>
                    </div>

                    <div className="p-8 md:p-12 text-center space-y-5">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black text-xl">
                            RT
                        </div>

                        <div className="space-y-2 max-w-md mx-auto">
                            <h1 className="text-xl md:text-2xl font-black text-emerald-950 tracking-tight">
                                Halaman Dalam Pengembangan
                            </h1>
                            <p className="text-xs md:text-sm text-emerald-950/65 font-medium leading-relaxed">
                                Fitur ini sedang dalam tahap penyempurnaan dan akan segera tersedia untuk digunakan.
                            </p>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="px-5 py-2.5 rounded-full text-xs md:text-sm font-bold text-emerald-950 bg-white border border-emerald-950/15 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                                Kembali
                            </button>
                            <Link
                                href="/bendahara/iuran"
                                className="px-6 py-2.5 rounded-full text-xs md:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-colors"
                            >
                                Ke Menu Iuran
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Placeholder.layout = (page) => <AppLayout title="Halaman Dalam Pengembangan">{page}</AppLayout>;