import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';

export default function SetoranIndex({ keluarga, setoran, total_poin_kk, poin_saya, per_anggota }) {
    const jenisIcon = {
        PLASTIK: '🥤',
        KERTAS: '📄',
        ORGANIK: '🍃',
        LOGAM: '🔩',
        LAINNYA: '📦',
    };

    const jenisLabel = {
        PLASTIK: 'Plastik',
        KERTAS: 'Kertas',
        ORGANIK: 'Organik',
        LOGAM: 'Logam',
        LAINNYA: 'Lainnya',
    };

    const getMedali = (index) => ['🥇', '🥈', '🥉'][index] || '';

    return (
        <>
            <Head title="Setoran Sampah" />

            {!keluarga ? (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                    Data keluarga belum tersedia.
                </div>
            ) : (
                <>
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">Setoran Sampah</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {keluarga.tipe_keluarga === 'RUMAH_KOS' ? 'Rumah Kos ' : 'Keluarga '}
                            {keluarga.nama_kk}
                        </p>
                    </div>

                    {/* Kartu Poin */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
                            <p className="text-sm text-gray-500">Poin Saya</p>
                            <p className="text-3xl font-bold text-primary-700 mt-1">
                                {poin_saya.toLocaleString('id-ID')} poin
                            </p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
                            <p className="text-sm text-gray-500">Total Poin Keluarga</p>
                            <p className="text-3xl font-bold text-primary-700 mt-1">
                                {total_poin_kk.toLocaleString('id-ID')} poin
                            </p>
                        </div>
                    </div>

                    {/* Leaderboard Anggota */}
                    <div className="bg-white rounded-lg shadow p-6 mb-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">
                            🏆 Kontribusi Anggota
                        </h2>
                        {per_anggota.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-4">Belum ada data.</p>
                        ) : (
                            <div className="space-y-2">
                                {per_anggota.map((a, i) => (
                                    <div
                                        key={a.id}
                                        className={`flex items-center justify-between p-3 rounded-lg ${
                                            a.saya ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-xl w-6 text-center">
                                                {getMedali(i) || `${i + 1}.`}
                                            </span>
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {a.nama} {a.saya && <span className="text-xs text-primary-600">(Anda)</span>}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {a.hubungan} · {a.jumlah_setoran}x setor · {a.total_kg} kg
                                                </p>
                                            </div>
                                        </div>
                                        <span className="font-bold text-primary-700">{a.poin} poin</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Riwayat Setoran */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="px-6 py-4 border-b">
                            <h2 className="text-lg font-semibold text-gray-800">Riwayat Setoran</h2>
                        </div>
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Tanggal</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Penyetor</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Jenis</th>
                                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Berat</th>
                                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Poin</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {setoran.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-6 text-gray-500 text-sm">
                                            Belum ada riwayat setoran.
                                        </td>
                                    </tr>
                                ) : (
                                    setoran.map((s) => (
                                        <tr key={s.id}>
                                            <td className="px-4 py-3 text-sm text-gray-600">{s.tgl_setor}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-gray-800">{s.nama_penyetor}</p>
                                                <p className="text-xs text-gray-500">{s.hubungan_penyetor}</p>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {jenisIcon[s.jenis]} {jenisLabel[s.jenis]}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-700">{s.berat_kg} kg</td>
                                            <td className="px-4 py-3 text-right">
                                                <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-sm font-medium">
                                                    +{s.poin_didapat}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </>
    );
}

SetoranIndex.layout = (page) => <AppLayout title="Setoran Sampah">{page}</AppLayout>;