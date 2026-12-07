import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';

const jabatanPengurus = {
    admin: 'Ketua RT',
    bendahara: 'Bendahara',
    sekretaris: 'Sekretaris',
    petugas_cash: 'Petugas Tunai',
};

const tombol = 'inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50';
const tombolPrimer = tombol + ' bg-emerald-700 text-white hover:bg-emerald-950 focus-visible:outline-emerald-700';

function alamatFoto(path) {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('/storage/')) return path;
    return path.startsWith('storage/') ? '/' + path : '/storage/' + path;
}

function kekuatanSandi(sandi) {
    return [
        sandi.length >= 8,
        /[A-Z]/.test(sandi),
        /[0-9]/.test(sandi),
        /[^a-zA-Z0-9]/.test(sandi),
    ].filter(Boolean).length;
}

function KolomProfil({ label, type = 'text', autoComplete, value, onChange, error, required, maxLength, minLength }) {
    const id = useId();
    const [terlihat, setTerlihat] = useState(false);
    const sandi = type === 'password';

    return (
        <div className="grid min-w-0 gap-1.5">
            <label htmlFor={id} className="text-xs font-bold uppercase tracking-wide text-emerald-950/80">{label}</label>
            <div className="relative">
                <input
                    id={id}
                    type={sandi && terlihat ? 'text' : type}
                    autoComplete={autoComplete}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    required={required}
                    maxLength={maxLength}
                    minLength={minLength}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? id + '-error' : undefined}
                    className={'block min-h-11 w-full rounded-2xl border border-emerald-950/20 bg-emerald-700/5 px-4 py-2.5 text-sm font-medium text-emerald-950 focus:border-emerald-700 focus:bg-white focus:outline focus:outline-2 focus:outline-emerald-700/20' + (sandi ? ' pr-24' : '')}
                />
                {sandi && (
                    <button
                        type="button"
                        aria-label={(terlihat ? 'Sembunyikan ' : 'Lihat ') + label.toLowerCase()}
                        onClick={() => setTerlihat(!terlihat)}
                        className="absolute inset-y-0 right-1 rounded-full px-3 text-xs font-bold text-emerald-700 hover:underline focus-visible:outline focus-visible:outline-emerald-700"
                    >
                        {terlihat ? 'Sembunyikan' : 'Lihat'}
                    </button>
                )}
            </div>
            {error && <p id={id + '-error'} className="break-words rounded-lg bg-emerald-950 px-3 py-2 text-xs font-semibold text-white">{error}</p>}
        </div>
    );
}

function KartuProfil({ id, title, description, children }) {
    return (
        <section aria-labelledby={id} className="min-w-0 overflow-hidden rounded-3xl border border-emerald-950/10 bg-white">
            <header className="flex items-center gap-3 border-b border-emerald-950/10 bg-emerald-700/5 p-5 sm:px-6">
                <span aria-hidden="true" className="h-8 w-1 shrink-0 rounded-full bg-emerald-700" />
                <div>
                    <h2 id={id} className="text-lg font-extrabold tracking-tight">{title}</h2>
                    <p className="text-xs text-emerald-950/75">{description}</p>
                </div>
            </header>
            {children}
        </section>
    );
}

export default function BendaharaProfilIndex({ user = {} }) {
    const fileInput = useRef(null);
    const [pratinjau, setPratinjau] = useState(null);
    const [menarikFoto, setMenarikFoto] = useState(false);
    const jabatan = user.jabatan || jabatanPengurus[user.role] || 'Pengurus RT';
    const profil = useForm({
        nama: user.nama || '',
        email: user.email || '',
        no_hp: user.no_hp || '',
    });
    const sandi = useForm({
        password_lama: '',
        password_baru: '',
        password_baru_confirmation: '',
    });
    const foto = useForm({ foto: null });
    const berkas = foto.data.foto;
    const sumberFoto = pratinjau || alamatFoto(user.foto_profil);
    const skor = kekuatanSandi(sandi.data.password_baru);
    const labelKekuatan = ['Sangat lemah', 'Lemah', 'Sedang', 'Kuat', 'Kuat'];

    useEffect(() => {
        if (!berkas) {
            setPratinjau(null);
            return;
        }

        const url = URL.createObjectURL(berkas);
        setPratinjau(url);
        return () => URL.revokeObjectURL(url);
    }, [berkas]);

    function pilihFoto(file) {
        if (!file || foto.processing) return;
        foto.clearErrors('foto');
        foto.setData('foto', file);
    }

    function hapusPilihanFoto() {
        foto.reset('foto');
        foto.clearErrors('foto');
        if (fileInput.current) fileInput.current.value = '';
    }

    function simpanFoto(event) {
        event.preventDefault();
        foto.post('/bendahara/profil/foto', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: hapusPilihanFoto,
        });
    }

    function simpanProfil(event) {
        event.preventDefault();
        profil.put('/bendahara/profil/update', { preserveScroll: true });
    }

    function simpanSandi(event) {
        event.preventDefault();
        sandi.put('/bendahara/profil/password', {
            preserveScroll: true,
            onSuccess: () => sandi.reset(),
        });
    }

    return (
        <div className="mx-auto grid max-w-6xl gap-5 pb-8 text-emerald-950 md:gap-6 md:pb-12">
            <Head title={'Profil ' + jabatan} />

            <header className="grid min-w-0 justify-items-center gap-4 rounded-[2rem] bg-emerald-950 p-5 text-center text-white sm:p-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:justify-items-start md:gap-6 md:text-left">
                <div
                    onDragOver={(event) => { event.preventDefault(); setMenarikFoto(true); }}
                    onDragLeave={() => setMenarikFoto(false)}
                    onDrop={(event) => {
                        event.preventDefault();
                        setMenarikFoto(false);
                        pilihFoto(event.dataTransfer.files[0]);
                    }}
                    className={'grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 bg-white/10 text-3xl font-black sm:size-28 ' + (menarikFoto ? 'border-dashed border-white' : 'border-white/20')}
                >
                    {sumberFoto
                        ? <img src={sumberFoto} alt={pratinjau ? 'Pratinjau foto profil' : 'Foto profil'} className="size-full object-cover" />
                        : <span aria-hidden="true">{user.nama?.charAt(0).toUpperCase() || 'P'}</span>}
                </div>

                <div className="min-w-0">
                    <p className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold">{jabatan}</p>
                    <h1 className="mt-2 break-words text-2xl font-black tracking-tight md:text-4xl">{user.nama || 'Profil Pengurus RT'}</h1>
                    {user.email && <p className="mt-1 break-all text-sm text-white/80">{user.email}</p>}
                    {user.no_hp && <p className="mt-1 break-words text-sm text-white/80">{user.no_hp}</p>}
                </div>

                <div className="grid justify-items-center gap-1.5 md:justify-items-end">
                    <button type="button" onClick={() => fileInput.current?.click()} disabled={foto.processing} className={tombol + ' bg-white text-emerald-950 hover:bg-white/90 focus-visible:outline-white'}>
                        Ubah Foto Profil
                    </button>
                    <input ref={fileInput} type="file" accept="image/jpeg,image/png" onChange={(event) => pilihFoto(event.target.files[0])} className="hidden" />
                    <p className="text-xs text-white/80">JPG atau PNG, maksimal 2 MB</p>
                </div>
            </header>

            {berkas && (
                <form onSubmit={simpanFoto} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/10 bg-white p-4 sm:px-5">
                    <div className="min-w-0">
                        <p className="text-sm font-bold">Foto profil baru dipilih</p>
                        <p className="break-all text-xs text-emerald-950/75">{berkas.name}</p>
                        {foto.errors.foto && <p role="alert" className="mt-1 text-xs font-semibold">{foto.errors.foto}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={foto.processing} onClick={hapusPilihanFoto} className={tombol + ' border border-emerald-950/20 hover:bg-emerald-700/5 focus-visible:outline-emerald-700'}>Batal</button>
                        <button type="submit" disabled={foto.processing} className={tombolPrimer}>{foto.processing ? 'Mengunggah…' : 'Simpan Foto'}</button>
                    </div>
                </form>
            )}

            <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
                <KartuProfil id="informasi-pribadi" title="Informasi Pribadi" description="Perbarui nama dan informasi kontak akun Anda.">
                    <form onSubmit={simpanProfil} className="grid gap-4 p-5 sm:px-6">
                        <KolomProfil label="Nama Lengkap" autoComplete="name" value={profil.data.nama} onChange={(nilai) => profil.setData('nama', nilai)} error={profil.errors.nama} required maxLength={100} />
                        <KolomProfil label="Alamat Email" type="email" autoComplete="email" value={profil.data.email} onChange={(nilai) => profil.setData('email', nilai)} error={profil.errors.email} />
                        <KolomProfil label="Nomor HP" type="tel" autoComplete="tel" value={profil.data.no_hp} onChange={(nilai) => profil.setData('no_hp', nilai)} error={profil.errors.no_hp} required maxLength={15} />
                        <button type="submit" disabled={profil.processing} className={tombolPrimer + ' mt-1 sm:justify-self-end'}>{profil.processing ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
                    </form>
                </KartuProfil>

                <KartuProfil id="keamanan-akun" title="Keamanan Akun" description="Gunakan minimal 8 karakter untuk kata sandi baru.">
                    <form onSubmit={simpanSandi} className="grid gap-4 p-5 sm:px-6">
                        <KolomProfil label="Kata Sandi Saat Ini" type="password" autoComplete="current-password" value={sandi.data.password_lama} onChange={(nilai) => sandi.setData('password_lama', nilai)} error={sandi.errors.password_lama} required />
                        <KolomProfil label="Kata Sandi Baru" type="password" autoComplete="new-password" value={sandi.data.password_baru} onChange={(nilai) => sandi.setData('password_baru', nilai)} error={sandi.errors.password_baru} required minLength={8} />
                        {sandi.data.password_baru && (
                            <div className="grid gap-1 text-xs font-semibold text-emerald-950/80">
                                <span>Kekuatan kata sandi · {labelKekuatan[skor]}</span>
                                <div aria-hidden="true" className="grid grid-cols-4 gap-1">
                                    {[1, 2, 3, 4].map((tingkat) => <span key={tingkat} className={'h-1.5 rounded-full ' + (tingkat <= skor ? 'bg-emerald-700' : 'bg-emerald-700/10')} />)}
                                </div>
                            </div>
                        )}
                        <KolomProfil label="Konfirmasi Kata Sandi Baru" type="password" autoComplete="new-password" value={sandi.data.password_baru_confirmation} onChange={(nilai) => sandi.setData('password_baru_confirmation', nilai)} error={sandi.errors.password_baru_confirmation} required />
                        <button type="submit" disabled={sandi.processing} className={tombol + ' mt-1 bg-emerald-950 text-white hover:bg-emerald-700 focus-visible:outline-emerald-700 sm:justify-self-end'}>{sandi.processing ? 'Memproses…' : 'Ubah Kata Sandi'}</button>
                    </form>
                </KartuProfil>
            </div>
        </div>
    );
}

BendaharaProfilIndex.layout = (page) => <AppLayout title="Profil Saya">{page}</AppLayout>;
