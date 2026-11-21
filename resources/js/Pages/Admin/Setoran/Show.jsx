import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

export default function Placeholder() {
    return (
        <>
            <Head title="Halaman" />
            <div className="space-y-6">
                <div className="bg-white rounded-3xl shadow-lg p-12 text-center border border-gray-100">
                    <div className="w-20 h-20 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                        <span className="text-4xl">🚧</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Halaman Dalam Pengembangan</h3>
                    <p className="text-sm text-gray-500 mt-2">Fitur ini akan segera tersedia</p>
                </div>
            </div>
        </>
    );
}

Placeholder.layout = (page) => <AppLayout title="Halaman">{page}</AppLayout>;