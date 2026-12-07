import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { useEffect, useId, useState } from 'react';
import Notifikasi from '@/Components/Notifikasi';

function menuPanel(role, icons, tindakLanjut) {
    const paguyuban = role === 'paguyuban';
    const dasar = paguyuban ? '/admin' : '/bendahara';
    const item = (href, label, icon, jumlah) => ({ href: dasar + href, label, icon: icons[icon], jumlah });
    const dashboard = item('/dashboard', 'Dashboard', 'home');

    if (paguyuban) {
        return [
            dashboard,
            item('/rt', 'Data RT', 'building'),
            item('/setoran', 'Setoran Masuk', 'inbox'),
            item('/laporan', 'Laporan Paguyuban', 'chart'),
        ];
    }

    const keuangan = ['admin', 'bendahara'].includes(role);
    const operasional = role !== 'petugas_cash';

    return [
        dashboard,
        { id: 'data', label: 'Data RT', icon: icons.users, items: [
            item('/keluarga', 'Data Warga', 'users'),
            item('/pengurus', 'Pengurus', 'badge'),
        ] },
        { id: 'keuangan', label: 'Keuangan', icon: icons.wallet, items: [
            item('/iuran', 'Iuran', 'wallet'),
            item('/kas', 'Buku Kas', 'book'),
            item('/setor-paguyuban', 'Setor ke Paguyuban', 'upload', tindakLanjut.setoran),
            item('/laporan', 'Laporan Keuangan', 'chart'),
            item('/laporan/kas', 'Laporan Kas', 'book'),
            ...(keuangan ? [item('/rekonsiliasi', 'Rekonsiliasi Midtrans', 'check')] : []),
        ] },
        ...(operasional ? [{ id: 'operasional', label: 'Operasional', icon: icons.calendar, items: [
            item('/operasional', 'Jadwal dan Pengumuman', 'calendar'),
            item('/pengaduan', 'Pengaduan Warga', 'inbox', tindakLanjut.pengaduan),
        ] }] : []),
        item('/pengaturan', 'Pengaturan RT', 'settings'),
    ];
}

const menuClass = 'flex min-h-11 w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200';
const aktifClass = 'border-white/15 bg-emerald-700 text-white';
const biasaClass = 'text-white/80 hover:bg-white/10 hover:text-white';

function AngkaTindakLanjut({ jumlah, className = '' }) {
    if (!jumlah) return null;

    return (
        <span className={`min-w-5 rounded-full bg-emerald-100 px-1 text-center text-[10px] font-bold leading-5 text-emerald-950 ${className}`}>
            <span aria-hidden="true">{jumlah > 99 ? '99+' : jumlah}</span>
            <span className="sr-only">{jumlah} perlu ditindaklanjuti</span>
        </span>
    );
}

function TautanSidebar({ item, aktif, onClick }) {
    const dipilih = aktif?.href === item.href;

    return (
        <Link
            href={item.href}
            aria-current={dipilih ? 'page' : undefined}
            onClick={onClick}
            className={menuClass + ' ' + (dipilih ? aktifClass : biasaClass)}
        >
            <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            <AngkaTindakLanjut jumlah={item.jumlah} />
        </Link>
    );
}

function IsiSidebar({ menu, aktif, identitas, dashboard, terbuka, setTerbuka, selesai }) {
    const groupId = useId();

    return (
        <>
            <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-white/15 px-4 py-2">
                <Link href={dashboard} onClick={selesai} className="flex min-h-11 min-w-0 items-center gap-3 text-white focus-visible:outline focus-visible:outline-emerald-200">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-700 text-xl font-bold">↻</span>
                    <span className="grid min-w-0 gap-0.5">
                        <span className="text-lg font-black leading-none tracking-tight">OPBM</span>
                        <span className="text-xs font-medium text-white/75">{identitas}</span>
                    </span>
                </Link>
                {selesai && <button type="button" onClick={selesai} aria-label="Tutup menu samping" className="grid size-11 shrink-0 place-items-center rounded-xl text-2xl text-white hover:bg-white/10">×</button>}
            </div>
            <nav aria-label="Navigasi panel" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
                <ul className="grid gap-1">
                    {menu.map((bagian) => {
                        if (!bagian.items) {
                            return <li key={bagian.href}><TautanSidebar item={bagian} aktif={aktif} onClick={selesai} /></li>;
                        }

                        const aktifGrup = bagian.items.some((item) => item.href === aktif?.href);
                        const expanded = terbuka[bagian.id] ?? aktifGrup;
                        const jumlah = bagian.items.reduce((total, item) => total + (item.jumlah ?? 0), 0);
                        const id = groupId + '-' + bagian.id;

                        return (
                            <li key={bagian.id}>
                                <button
                                    type="button"
                                    onClick={() => setTerbuka((sebelumnya) => ({ ...sebelumnya, [bagian.id]: !expanded }))}
                                    aria-expanded={expanded}
                                    aria-controls={id}
                                    className={menuClass + ' ' + (aktifGrup ? 'bg-white/10 text-white' : biasaClass)}
                                >
                                    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center">{bagian.icon}</span>
                                    <span className="flex-1">{bagian.label}</span>
                                    {!expanded && <AngkaTindakLanjut jumlah={jumlah} />}
                                    <span aria-hidden="true" className={'mr-1 size-2 shrink-0 -translate-y-0.5 rotate-45 border-b-2 border-r-2 border-current transition-transform ' + (expanded ? 'translate-y-0.5 rotate-[225deg]' : '')} />
                                </button>
                                <ul id={id} hidden={!expanded} className="my-1 ml-5 border-l border-white/20 pl-2">
                                    {bagian.items.map((item) => <li key={item.href}><TautanSidebar item={item} aktif={aktif} onClick={selesai} /></li>)}
                                </ul>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}

function MenuProfil({ user, roleLabel, inisial, icons, paguyuban }) {
    const path = user.foto_profil;
    const foto = path && (path.startsWith('http') || path.startsWith('/') ? path : '/' + (path.startsWith('storage/') ? path : 'storage/' + path));
    const kelasMenu = 'flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-emerald-950 data-[focus]:bg-emerald-50';

    return (
        <Menu>
            <MenuButton className="flex min-h-11 max-w-full shrink-0 items-center gap-2 rounded-full border border-emerald-950/10 bg-emerald-50 p-1 text-left text-emerald-950 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 sm:pr-3" aria-label="Menu profil">
                {foto
                    ? <img src={foto} alt="" className="size-9 shrink-0 rounded-full object-cover" />
                    : <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-950 text-xs font-bold text-white">{inisial}</span>}
                <span className="hidden min-w-0 sm:grid">
                    <span className="text-[10px] font-bold text-emerald-700">{roleLabel}</span>
                    <span className="max-w-36 truncate text-xs font-bold">{user.nama}</span>
                </span>
            </MenuButton>
            <MenuItems anchor={{ to: 'bottom end', gap: 8, padding: 8 }} className="z-[70] grid w-60 max-w-[calc(100vw-1rem)] gap-1 rounded-2xl border border-emerald-950/10 bg-white p-2 shadow-lg focus:outline-none">
                <div className="border-b border-emerald-950/10 px-3 pb-2 pt-1">
                    <p className="break-words text-sm font-bold">{user.nama}</p>
                    <p className="text-xs text-emerald-950/75">{roleLabel}</p>
                </div>
                <MenuItem as={Link} href={paguyuban ? '/admin/profil' : '/bendahara/profil'} className={kelasMenu}>
                    <span aria-hidden="true">{icons.user}</span> Profil Saya
                </MenuItem>
                <MenuItem as={Link} href="/logout" method="post" className={kelasMenu}>
                    <span aria-hidden="true">{icons.logout}</span> Keluar Akun
                </MenuItem>
            </MenuItems>
        </Menu>
    );
}

function IkonMenu() {
    return <span aria-hidden="true" className="grid w-5 gap-1"><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /></span>;
}

export default function SidebarLayout({ user, roleLabel, inisial, icons, url, title, children }) {
    const [desktop, setDesktop] = useState(true);
    const [mobile, setMobile] = useState(false);
    const [terbuka, setTerbuka] = useState({});
    const [tindakLanjut, setTindakLanjut] = useState({});
    const paguyuban = user.role === 'paguyuban';
    const identitas = paguyuban ? 'Panel Paguyuban' : 'Panel RT';
    const menu = menuPanel(user.role, icons, tindakLanjut);
    const jumlahTindakLanjut = (tindakLanjut.pengaduan ?? 0) + (tindakLanjut.setoran ?? 0);
    const halaman = url.split(/[?#]/)[0];
    const aktif = menu.flatMap((item) => item.items ?? [item])
        .filter((item) => halaman === item.href || halaman.startsWith(item.href + '/'))
        .sort((kiri, kanan) => kanan.href.length - kiri.href.length)[0];
    const isiSidebar = { menu, aktif, identitas, dashboard: menu[0].href, terbuka, setTerbuka };

    useEffect(() => {
        const desktopMedia = window.matchMedia('(min-width: 1024px)');
        const tutupDiDesktop = (event) => { if (event.matches) setMobile(false); };
        desktopMedia.addEventListener('change', tutupDiDesktop);
        return () => desktopMedia.removeEventListener('change', tutupDiDesktop);
    }, []);

    return (
        <div className={'grid min-h-screen min-w-0 bg-emerald-50/40 font-sans text-emerald-950 antialiased ' + (desktop ? 'lg:grid-cols-[15rem_minmax(0,1fr)]' : '')}>
            {desktop && (
                <aside id="sidebar-panel" className="sticky top-0 hidden h-dvh min-h-0 flex-col self-start bg-emerald-950 text-white lg:flex">
                    <IsiSidebar {...isiSidebar} />
                </aside>
            )}

            <div className="flex min-w-0 flex-col">
                <header className="sticky top-0 z-40 flex min-h-16 min-w-0 items-center justify-between gap-2 border-b border-emerald-950/10 bg-white px-3 py-2 sm:px-5 lg:px-7">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <button type="button" aria-label={jumlahTindakLanjut ? `Buka menu samping, ${jumlahTindakLanjut} perlu ditindaklanjuti` : 'Buka menu samping'} aria-expanded={mobile} onClick={() => setMobile(true)} className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-emerald-950/10 text-emerald-950 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-emerald-700 lg:hidden">
                            <IkonMenu />
                            <AngkaTindakLanjut jumlah={jumlahTindakLanjut} className="absolute -right-1 -top-1 ring-2 ring-white" />
                        </button>
                        <button type="button" aria-label={desktop ? 'Ciutkan menu samping' : `Tampilkan menu samping${jumlahTindakLanjut ? `, ${jumlahTindakLanjut} perlu ditindaklanjuti` : ''}`} aria-expanded={desktop} aria-controls={desktop ? 'sidebar-panel' : undefined} onClick={() => setDesktop(!desktop)} className="relative hidden size-11 shrink-0 place-items-center rounded-xl border border-emerald-950/10 text-emerald-950 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-emerald-700 lg:grid">
                            <IkonMenu />
                            {!desktop && <AngkaTindakLanjut jumlah={jumlahTindakLanjut} className="absolute -right-1 -top-1 ring-2 ring-white" />}
                        </button>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-emerald-700">{identitas}</p>
                            <p className="truncate text-sm font-extrabold sm:text-base">{title || aktif?.label || 'Profil Saya'}</p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        {!paguyuban && <Notifikasi key={user.id} endpoint="/bendahara/notifikasi" onTindakLanjut={setTindakLanjut} />}
                        <MenuProfil user={user} roleLabel={roleLabel} inisial={inisial} icons={icons} paguyuban={paguyuban} />
                    </div>
                </header>

                {children}

                <footer className="border-t border-emerald-950/10 px-4 py-4 text-center text-xs text-emerald-950/75">OPBM Kota Jambi</footer>
            </div>

            <Dialog open={mobile} onClose={setMobile} className="relative z-[90] lg:hidden">
                <DialogBackdrop className="fixed inset-0 bg-emerald-950/60" />
                <DialogPanel className="fixed inset-y-0 left-0 flex w-[min(18rem,calc(100vw-1rem))] flex-col bg-emerald-950 text-white shadow-xl">
                    <DialogTitle className="sr-only">Menu {identitas}</DialogTitle>
                    <IsiSidebar {...isiSidebar} selesai={() => setMobile(false)} />
                </DialogPanel>
            </Dialog>
        </div>
    );
}
