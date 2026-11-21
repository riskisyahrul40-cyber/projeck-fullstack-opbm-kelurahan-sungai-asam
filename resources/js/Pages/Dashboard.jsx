import AppLayout from '@/Layouts/AppLayout';

export default function Dashboard() {
    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
                    <p className="text-sm text-gray-500">Total KK Aktif</p>
                    <p className="text-3xl font-bold text-primary-700 mt-1">0</p>
                </div>
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
                    <p className="text-sm text-gray-500">Iuran Bulan Ini</p>
                    <p className="text-3xl font-bold text-primary-700 mt-1">Rp 0</p>
                </div>
                <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
                    <p className="text-sm text-gray-500">Total Poin Sampah</p>
                    <p className="text-3xl font-bold text-primary-700 mt-1">0</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-primary-700 mb-2">
                    Selamat Datang di OPBM
                </h2>
                <p className="text-gray-600">
                    Aplikasi Operator Pengumpul Sampah Berbasis Masyarakat.
                    Kelola data warga, iuran, dan setoran sampah dengan transparan.
                </p>
            </div>
        </>
    );
}

Dashboard.layout = (page) => <AppLayout title="Dashboard">{page}</AppLayout>;