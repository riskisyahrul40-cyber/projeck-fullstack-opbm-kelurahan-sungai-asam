import AppLayout from '@/Layouts/AppLayout';
import Pilihan from '@/Components/Pilihan';
import { HalamanDaftar, JudulOperasional, PanelOperasional, PesanForm, kontrol, tombol, tombolRingan } from '@/Components/PanelOperasional';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

const kategori = { UMUM: 'Umum', RAPAT: 'Rapat', KEGIATAN: 'Kegiatan', KERJA_BAKTI: 'Kerja Bakti', PENTING: 'Penting' };

function FormPengumuman({ item, onClose }) {
    const inputUndangan = useRef(null);
    const form = useForm({
        judul: item?.judul || '',
        isi: item?.isi || '',
        kategori: item?.kategori || 'UMUM',
        is_penting: Boolean(item?.is_penting),
        undangan: null,
        tanggal_kegiatan: item?.tanggal_kegiatan || '',
        hapus_undangan: false,
    });

    function simpan(event) {
        event.preventDefault();
        const url = '/bendahara/operasional/pengumuman';
        form.transform((data) => item ? { ...data, _method: 'PUT' } : data);
        form.post(item ? `${url}/${item.id}` : url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                if (inputUndangan.current) inputUndangan.current.value = '';
                onClose?.();
            },
        });
    }

    return (
        <form onSubmit={simpan} className="grid gap-3">
            <label className="grid gap-1 text-sm font-bold">Judul
                <input value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} required maxLength={200} className={kontrol} />
            </label>
            <Pilihan label="Kategori" value={form.data.kategori} onChange={(v) => form.setData('kategori', v)}>
                {Object.entries(kategori).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </Pilihan>
            <label className="grid gap-1 text-sm font-bold">Isi pengumuman
                <textarea value={form.data.isi} onChange={(e) => form.setData('isi', e.target.value)} required maxLength={4000} rows={4} className={kontrol} />
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-bold">File undangan (opsional)
                <input ref={inputUndangan} type="file" accept=".pdf,application/pdf" onChange={(e) => form.setData('undangan', e.target.files[0] || null)}
                    disabled={form.data.hapus_undangan} className={kontrol + ' block w-full min-w-0 file:mr-3 file:rounded-full file:border-0 file:bg-emerald-100 file:px-3 file:py-1 file:font-bold file:text-emerald-950 disabled:opacity-50'} />
                <span className="text-xs font-normal text-emerald-950/75">PDF, maksimal 5 MB.</span>
            </label>
            {item?.nama_undangan && (
                <div className="grid gap-1 text-sm">
                    <p className="break-all text-xs text-emerald-950/75">File tersimpan: {item.nama_undangan}</p>
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={form.data.hapus_undangan} onChange={(e) => {
                            const hapus = e.target.checked;
                            inputUndangan.current.value = '';
                            form.setData((data) => ({ ...data, undangan: null, hapus_undangan: hapus }));
                        }} /> Hapus file tersimpan
                    </label>
                </div>
            )}
            <label className="grid min-w-0 gap-1 text-sm font-bold">Tanggal kegiatan (opsional)
                <input type="date" value={form.data.tanggal_kegiatan} onChange={(e) => form.setData('tanggal_kegiatan', e.target.value)} className={kontrol} />
                <span className="text-xs font-normal text-emerald-950/75">Isi tanggal agar undangan juga muncul di Jadwal warga.</span>
            </label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.data.is_penting} onChange={(e) => form.setData('is_penting', e.target.checked)} /> Tandai penting</label>
            <PesanForm errors={form.errors} />
            <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={form.processing} className={tombol}>{item ? 'Simpan perubahan' : 'Terbitkan pengumuman'}</button>
                {item && <button type="button" onClick={onClose} className={tombolRingan}>Batal edit</button>}
            </div>
        </form>
    );
}

export default function Operasional({ hari, jadwal, pengumuman }) {
    const { auth } = usePage().props;
    const bolehKeuangan = ['admin', 'bendahara'].includes(auth.user.role);
    const [edit, setEdit] = useState(null);
    const form = useForm({ hari: jadwal });
    function ubahHari(index, kolom, nilai) {
        form.setData('hari', form.data.hari.map((item, i) => i === index ? { ...item, [kolom]: nilai } : item));
    }

    return (
        <div className="mx-auto grid gap-5 pb-10 text-emerald-950">
            <Head title="Operasional RT" />
            <JudulOperasional title="Operasional RT">
                <div className="flex flex-wrap gap-2">
                    <Link href="/bendahara/pengaduan" className={tombolRingan}>Pengaduan Warga</Link>
                    {bolehKeuangan && (
                        <Link href="/bendahara/rekonsiliasi" className={tombolRingan}>Rekonsiliasi Midtrans</Link>
                    )}
                </div>
            </JudulOperasional>
            <div className="grid items-start gap-5 xl:grid-cols-2">
                <PanelOperasional title="Jadwal Penjemputan">
                    <p className="text-sm text-emerald-950/75">Jam ditampilkan dalam WIB. Warga RT menerima notifikasi jika jadwal berubah.</p>
                    <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); form.put('/bendahara/operasional/jadwal', { preserveScroll: true }); }}>
                        {hari.map((nama, index) => {
                            const item = form.data.hari[index];
                            return (
                                <fieldset key={nama} className="grid min-w-0 gap-2 rounded-2xl border border-emerald-950/10 p-3">
                                    <legend className="px-1 text-sm font-bold">{nama}</legend>
                                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.aktif} onChange={(e) => ubahHari(index, 'aktif', e.target.checked)} /> Ada penjemputan</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries({ mulai: 'Jam mulai', selesai: 'Jam selesai' }).map(([key, label]) => (
                                            <label key={key} className="grid min-w-0 gap-1 text-xs font-semibold">{label}
                                                <input type="time" value={item[key]} disabled={!item.aktif} required onChange={(e) => ubahHari(index, key, e.target.value)} className={kontrol + ' disabled:opacity-50'} />
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            );
                        })}
                        <PesanForm errors={form.errors} />
                        <button type="submit" disabled={form.processing} className={tombol + ' justify-self-start'}>Simpan jadwal</button>
                    </form>
                </PanelOperasional>
                <div className="grid gap-5">
                    <PanelOperasional title={edit ? 'Edit Pengumuman' : 'Pengumuman Baru'}>
                        <FormPengumuman key={edit?.id || 'baru'} item={edit} onClose={() => setEdit(null)} />
                    </PanelOperasional>
                    <PanelOperasional title="Riwayat Pengumuman">
                        {pengumuman.data.length === 0 && <p className="text-sm">Belum ada pengumuman.</p>}
                        {pengumuman.data.map((item) => (
                            <article key={item.id} className="grid min-w-0 gap-2 border-b border-emerald-950/10 pb-4 last:border-b-0">
                                <h3 className="break-words font-bold">{item.judul}</h3>
                                <p className="text-xs text-emerald-950/75">{kategori[item.kategori]} · {item.status === 'AKTIF' ? 'Aktif' : 'Diarsipkan'}</p>
                                <p className="whitespace-pre-line break-words text-sm">{item.isi}</p>
                                {item.nama_undangan && <p className="break-all text-xs text-emerald-950/75">Undangan PDF: {item.nama_undangan}</p>}
                                {item.status === 'AKTIF' && <div className="flex flex-wrap gap-2">
                                    <button type="button" className={tombolRingan} onClick={() => setEdit(item)}>Edit</button>
                                    <button type="button" className={tombolRingan} onClick={() => {
                                        if (window.confirm('Arsipkan pengumuman ini?')) router.post('/bendahara/operasional/pengumuman/' + item.id + '/arsip', {}, { preserveScroll: true, onSuccess: () => setEdit(null) });
                                    }}>Arsipkan</button>
                                </div>}
                            </article>
                        ))}
                        <HalamanDaftar daftar={pengumuman} />
                    </PanelOperasional>
                </div>
            </div>
        </div>
    );
}

Operasional.layout = (page) => <AppLayout>{page}</AppLayout>;
