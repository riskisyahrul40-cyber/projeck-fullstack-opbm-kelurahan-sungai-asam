import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AppLayout({ children, title }) {
    const { auth } = usePage().props || {};

    const wilayah = 'Sungai Asam RT 15';
    const rawRole = auth?.user?.role;
    const currentUrl = usePage().url;

    // Normalisasi role
    const isPaguyuban = rawRole === 'paguyuban';
    const isBendahara = ['admin', 'bendahara', 'sekretaris', 'petugas_cash'].includes(rawRole);
    const isWarga = rawRole === 'warga';

    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showMobileLayanan, setShowMobileLayanan] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const dashboardLink =
        isPaguyuban ? '/admin/dashboard' :
        isBendahara ? '/bendahara/dashboard' :
        isWarga ? '/warga/dashboard' : '/';

    const getInisial = (nama) => {
        if (!nama) return '?';
        return nama.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    };

    const avatarColor = isPaguyuban || isBendahara
        ? 'bg-emerald-950 text-white'
        : 'bg-emerald-600 text-white';

    const hasFoto = auth?.user?.foto_profil;
    const namaUser = auth?.user?.nama || 'User';
    const kontakUser = auth?.user?.no_hp || auth?.user?.email || '-';

    const getRoleLabel = (role) => {
        switch (role) {
            case 'paguyuban': return 'Administrator';
            case 'admin': return 'Ketua RT';
            case 'bendahara': return 'Bendahara RT';
            case 'sekretaris': return 'Sekretaris RT';
            case 'petugas_cash': return 'Petugas Cash';
            case 'warga': return 'Warga';
            default: return 'User';
        }
    };
    const roleLabel = getRoleLabel(rawRole);

    // Kumpulan Ikon SVG
    const icons = {
        home: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
        building: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
        ),
        inbox: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
        ),
        chart: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
        ),
        users: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
        badge: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
            </svg>
        ),
        wallet: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
        ),
        book: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
        check: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
        upload: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
        ),
        settings: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
        user: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
        ),
        calendar: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        ),
        phone: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
        ),
        megaphone: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
        ),
        document: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
        question: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
        grid: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
        ),
        logout: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
        ),
    };

    const getMenuItems = () => {
        const items = [{ href: dashboardLink, label: 'Dashboard', icon: icons.home }];

        if (isPaguyuban) {
            items.push(
                { href: '/admin/rt', label: 'Data RT', icon: icons.building },
                { href: '/admin/setoran', label: 'Setoran Masuk', icon: icons.inbox },
                { href: '/admin/laporan', label: 'Laporan Global', icon: icons.chart },
                { href: '/admin/profil', label: 'Profil', icon: icons.user },
            );
        }

        if (isBendahara) {
            items.push(
                { href: '/bendahara/keluarga', label: 'Data Warga', icon: icons.users },
                { href: '/bendahara/pengurus', label: 'Pengurus', icon: icons.badge },
                { href: '/bendahara/iuran', label: 'Iuran', icon: icons.wallet },
                { href: '/bendahara/kas', label: 'Buku Kas', icon: icons.book },
                // ⭐ Menu Konfirmasi dihapus dari sini ⭐
                { href: '/bendahara/setor-paguyuban', label: 'Setor Paguyuban', icon: icons.upload },
                { href: '/bendahara/laporan', label: 'Laporan', icon: icons.chart },
                { href: '/bendahara/pengaturan', label: 'Pengaturan', icon: icons.settings },
                { href: '/bendahara/profil', label: 'Profil', icon: icons.user },
            );
        }

        if (isWarga) {
            items.push(
                { href: '/warga/iuran', label: 'Iuran', icon: icons.wallet },
                { href: '/warga/laporan', label: 'Laporan', icon: icons.chart },
                { href: '/warga/profil', label: 'Profil', icon: icons.user },
            );
        }

        return items;
    };

    const layananList = [
        { href: '/warga/layanan/jadwal', icon: icons.calendar, label: 'Jadwal Penjemputan' },
        { href: '/warga/layanan/panduan', icon: icons.book, label: 'Panduan Pemilahan' },
        { href: '/warga/layanan/kontak', icon: icons.phone, label: 'Kontak Pengurus' },
        { href: '/warga/layanan/pengumuman', icon: icons.megaphone, label: 'Pengumuman RT' },
        { href: '/warga/layanan/surat', icon: icons.document, label: 'Syarat Pembuatan Surat' },
        { href: '/warga/layanan/faq', icon: icons.question, label: 'FAQ' },
    ];

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1280) {
                setShowMobileMenu(false);
                setShowMobileLayanan(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const appleEase = [0.16, 1, 0.3, 1];

    return (
        <div className="min-h-screen bg-emerald-50/40 flex flex-col font-sans antialiased text-emerald-950 selection:bg-emerald-200 selection:text-emerald-950">

            {/* ═══ NAVBAR STICKY PENUH (PUTIH BERSIH, IKUT SAAT SCROLL) ═══ */}
            <nav
                className={`sticky top-0 z-50 w-full bg-white border-b border-emerald-950/10 transition-shadow duration-300 ${
                    scrolled ? 'shadow-md shadow-emerald-950/5' : ''
                }`}
            >
                <div className="max-w-7xl mx-auto px-4 md:px-8 h-[72px] flex items-center justify-between gap-4">

                    {/* KIRI: BRAND IDENTITAS */}
                    <Link href={dashboardLink} className="flex items-center gap-3 group flex-shrink-0">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-300 bg-emerald-600 text-white group-hover:bg-emerald-700">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-extrabold text-lg tracking-tight text-emerald-950 leading-none">
                                OPBM
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-600 mt-1">
                                {wilayah}
                            </span>
                        </div>
                    </Link>

                    {/* TENGAH: MENU NAVIGASI DESKTOP */}
                    {auth?.user && (
                        <div className="hidden xl:flex items-center gap-1.5">
                            <NavLink href={dashboardLink} currentUrl={currentUrl}>Dashboard</NavLink>

                            {isPaguyuban && (
                                <>
                                    <NavLink href="/admin/rt" currentUrl={currentUrl}>Data RT</NavLink>
                                    <NavLink href="/admin/setoran" currentUrl={currentUrl}>Setoran</NavLink>
                                    <NavLink href="/admin/laporan" currentUrl={currentUrl}>Laporan</NavLink>
                                </>
                            )}

                            {isBendahara && (
                                <>
                                    <NavLink href="/bendahara/keluarga" currentUrl={currentUrl}>Data Warga</NavLink>
                                    <NavLink href="/bendahara/pengurus" currentUrl={currentUrl}>Pengurus</NavLink>
                                    <NavLink href="/bendahara/iuran" currentUrl={currentUrl}>Iuran</NavLink>
                                    <NavLink href="/bendahara/kas" currentUrl={currentUrl}>Buku Kas</NavLink>
                                    {/* ⭐ Menu Konfirmasi dihapus dari sini ⭐ */}
                                    <NavLink href="/bendahara/setor-paguyuban" currentUrl={currentUrl}>Setor</NavLink>
                                    <NavLink href="/bendahara/laporan" currentUrl={currentUrl}>Laporan</NavLink>
                                    <NavLink href="/bendahara/pengaturan" currentUrl={currentUrl}>Pengaturan</NavLink>
                                </>
                            )}

                            {isWarga && (
                                <>
                                    <NavLink href="/warga/iuran" currentUrl={currentUrl}>Iuran</NavLink>
                                    <NavLink href="/warga/laporan" currentUrl={currentUrl}>Laporan</NavLink>
                                    <LayananDropdownDesktop layananList={layananList} currentUrl={currentUrl} appleEase={appleEase} />
                                </>
                            )}
                        </div>
                    )}

                    {/* KANAN: PROFIL USER & TOMBOL MOBILE */}
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                        {auth?.user ? (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="flex items-center gap-2.5 rounded-full py-1 pl-1.5 pr-2 md:pr-3.5 transition-colors bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-950/10 cursor-pointer"
                                >
                                    {hasFoto ? (
                                        <img
                                            src={`/storage/${auth.user.foto_profil}`}
                                            alt={namaUser}
                                            className="w-8 h-8 rounded-full object-cover border border-emerald-950/15"
                                        />
                                    ) : (
                                        <div className={`w-8 h-8 ${avatarColor} rounded-full flex items-center justify-center font-bold text-xs`}>
                                            {getInisial(namaUser)}
                                        </div>
                                    )}
                                    <div className="hidden md:flex flex-col items-start whitespace-nowrap">
                                        <span className="text-[9px] leading-none font-bold uppercase tracking-widest text-emerald-600">
                                            {roleLabel}
                                        </span>
                                        <span className="text-xs font-extrabold leading-tight text-emerald-950 mt-0.5 max-w-[120px] truncate">
                                            {namaUser}
                                        </span>
                                    </div>
                                    <svg
                                        className={`w-3.5 h-3.5 transition-transform duration-200 hidden md:block text-emerald-950/60 ${
                                            showUserMenu ? 'rotate-180' : ''
                                        }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {/* DROPDOWN PROFIL USER */}
                                <AnimatePresence>
                                    {showUserMenu && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                                transition={{ duration: 0.2, ease: appleEase }}
                                                className="absolute right-0 top-full mt-2.5 w-64 bg-white rounded-2xl shadow-xl shadow-emerald-950/10 border border-emerald-950/10 overflow-hidden z-50"
                                            >
                                                <div className="p-4 bg-emerald-950 text-white">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0">
                                                            {getInisial(namaUser)}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <span className="inline-block text-[9px] font-bold uppercase tracking-widest text-emerald-300">
                                                                {roleLabel}
                                                            </span>
                                                            <p className="text-sm font-extrabold text-white truncate">{namaUser}</p>
                                                            <p className="text-xs text-white/70 truncate mt-0.5">{kontakUser}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="p-2 space-y-1 bg-white">
                                                    {isPaguyuban && (
                                                        <DropdownLink href="/admin/profil" icon={icons.user} onClick={() => setShowUserMenu(false)}>
                                                            Profil Admin
                                                        </DropdownLink>
                                                    )}
                                                    {isBendahara && (
                                                        <DropdownLink href="/bendahara/profil" icon={icons.user} onClick={() => setShowUserMenu(false)}>
                                                            Profil {roleLabel}
                                                        </DropdownLink>
                                                    )}
                                                    {isWarga && (
                                                        <DropdownLink href="/warga/profil" icon={icons.user} onClick={() => setShowUserMenu(false)}>
                                                            Profil Saya
                                                        </DropdownLink>
                                                    )}

                                                    <div className="my-1 border-t border-emerald-950/10" />

                                                    <DropdownLink href="/logout" method="post" icon={icons.logout} danger onClick={() => setShowUserMenu(false)}>
                                                        Keluar Akun
                                                    </DropdownLink>
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="hidden md:flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition text-emerald-950 hover:bg-emerald-50"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition bg-emerald-600 text-white hover:bg-emerald-700"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}

                        {/* Tombol Menu Mobile */}
                        {auth?.user && (
                            <button
                                type="button"
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                aria-label="Menu Navigasi"
                                className={`xl:hidden w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                                    showMobileMenu
                                        ? 'bg-emerald-950 text-white'
                                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                }`}
                            >
                                {showMobileMenu ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* MOBILE MENU DRAWER */}
                <AnimatePresence>
                    {auth?.user && showMobileMenu && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: appleEase }}
                            className="xl:hidden bg-white border-t border-emerald-950/10 overflow-hidden"
                        >
                            <div className="max-w-7xl mx-auto p-4 sm:p-5 space-y-1.5 max-h-[80vh] overflow-y-auto">
                                <p className="px-3 pb-2 text-[10px] font-bold text-emerald-600 uppercase tracking-[0.18em]">
                                    Navigasi Utama
                                </p>

                                {getMenuItems().map((item, i) => (
                                    <MobileLink
                                        key={i}
                                        href={item.href}
                                        icon={item.icon}
                                        currentUrl={currentUrl}
                                        onClick={() => setShowMobileMenu(false)}
                                    >
                                        {item.label}
                                    </MobileLink>
                                ))}

                                {isWarga && (
                                    <div className="pt-3 border-t border-emerald-950/10 mt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowMobileLayanan(!showMobileLayanan)}
                                            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-emerald-50 text-emerald-950 transition-all font-bold cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                                                    {icons.grid}
                                                </div>
                                                <span className="text-sm">Layanan Warga</span>
                                            </div>
                                            <svg
                                                className={`w-4 h-4 text-emerald-950/60 transition-transform duration-300 ${
                                                    showMobileLayanan ? 'rotate-180' : ''
                                                }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>

                                        <AnimatePresence>
                                            {showMobileLayanan && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.25, ease: appleEase }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-2 ml-4 pl-4 border-l-2 border-emerald-950/15 space-y-1">
                                                        {layananList.map((item, i) => (
                                                            <MobileLink
                                                                key={i}
                                                                href={item.href}
                                                                icon={item.icon}
                                                                currentUrl={currentUrl}
                                                                onClick={() => {
                                                                    setShowMobileMenu(false);
                                                                    setShowMobileLayanan(false);
                                                                }}
                                                                small
                                                            >
                                                                {item.label}
                                                            </MobileLink>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* ═══ SUB-HEADER JUDUL HALAMAN ═══ */}
            {title && (
                <div className="bg-white border-b border-emerald-950/10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="w-1.5 h-6 bg-emerald-600 rounded-full" />
                            <h1 className="text-lg md:text-xl font-extrabold text-emerald-950 tracking-tight">
                                {title}
                            </h1>
                        </div>
                        <span className="hidden sm:inline-block text-xs font-bold text-emerald-600 uppercase tracking-widest">
                            {wilayah}
                        </span>
                    </div>
                </div>
            )}

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="max-w-7xl w-full mx-auto px-4 md:px-8 py-7 md:py-9 flex-1">{children}</main>

            {/* ═══ FOOTER (HIJAU GELAP SOLID) ═══ */}
            <footer className="bg-emerald-950 text-white/75 mt-auto border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 text-center">
                    <div className="flex justify-center items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </div>
                        <p className="font-extrabold text-xl text-white tracking-tight">OPBM</p>
                    </div>
                    <p className="font-semibold text-white/90">
                        Sistem Operator Pengumpul Sampah Berbasis Masyarakat
                    </p>
                    <p className="text-sm text-emerald-400 font-bold mt-1">
                        {wilayah} · Kota Jambi
                    </p>

                    <div className="w-16 h-0.5 bg-white/15 mx-auto my-6 rounded-full" />

                    <p className="text-xs text-white/50 font-medium">
                        © {new Date().getFullYear()} OPBM Kota Jambi. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

/* ═══ KOMPONEN NAVLINK DESKTOP ═══ */
function NavLink({ href, children, currentUrl }) {
    const isActive = currentUrl === href || currentUrl.startsWith(href + '/');

    return (
        <Link
            href={href}
            className={`px-4 py-2 rounded-full transition-colors duration-200 flex items-center whitespace-nowrap text-xs 2xl:text-sm ${
                isActive
                    ? 'bg-emerald-950 text-white font-bold'
                    : 'text-emerald-950/75 hover:text-emerald-950 hover:bg-emerald-50 font-semibold'
            }`}
        >
            {children}
        </Link>
    );
}

/* ═══ KOMPONEN DROPDOWN LAYANAN DESKTOP (LIST 1 KOLOM RAPI) ═══ */
function LayananDropdownDesktop({ layananList, currentUrl, appleEase }) {
    const [show, setShow] = useState(false);
    const isAnyLayananActive = layananList.some((item) => currentUrl.startsWith(item.href));

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setShow(!show)}
                className={`px-4 py-2 rounded-full transition-colors duration-200 flex items-center gap-1.5 whitespace-nowrap text-xs 2xl:text-sm cursor-pointer ${
                    isAnyLayananActive
                        ? 'bg-emerald-950 text-white font-bold'
                        : 'text-emerald-950/75 hover:text-emerald-950 hover:bg-emerald-50 font-semibold'
                }`}
            >
                <span>Layanan</span>
                <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${show ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <AnimatePresence>
                {show && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setShow(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.97 }}
                            transition={{ duration: 0.2, ease: appleEase }}
                            className="absolute right-0 top-full mt-2.5 w-64 bg-white rounded-2xl shadow-xl shadow-emerald-950/10 border border-emerald-950/10 overflow-hidden z-50"
                        >
                            <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-950/10">
                                <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">
                                    Layanan Warga
                                </p>
                            </div>

                            <div className="p-2 space-y-1 bg-white">
                                {layananList.map((item, i) => {
                                    const active = currentUrl.startsWith(item.href);
                                    return (
                                        <Link
                                            key={i}
                                            href={item.href}
                                            onClick={() => setShow(false)}
                                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors ${
                                                active
                                                    ? 'bg-emerald-950 text-white font-bold'
                                                    : 'hover:bg-emerald-50 text-emerald-950 font-semibold'
                                            }`}
                                        >
                                            <span
                                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                                    active
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'bg-emerald-50 text-emerald-600'
                                                }`}
                                            >
                                                {item.icon}
                                            </span>
                                            <span className="text-xs leading-snug">{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ═══ KOMPONEN MOBILE LINK ═══ */
function MobileLink({ href, icon, children, onClick, small, currentUrl }) {
    const isActive = currentUrl === href || currentUrl.startsWith(href + '/');

    return (
        <Link
            href={href}
            onClick={onClick}
            className={`flex items-center gap-3 px-4 ${small ? 'py-2.5' : 'py-3'} rounded-2xl transition-colors duration-200 ${
                isActive
                    ? 'bg-emerald-950 text-white font-bold'
                    : 'text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-950 font-semibold'
            }`}
        >
            <div
                className={`w-8 h-8 shrink-0 rounded-xl flex items-center justify-center ${
                    isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-950/10'
                }`}
            >
                {icon}
            </div>
            <span className={small ? 'text-xs' : 'text-sm'}>{children}</span>
        </Link>
    );
}

/* ═══ KOMPONEN DROPDOWN LINK PROFIL ═══ */
function DropdownLink({ href, icon, children, method, onClick, danger }) {
    const className = `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
        danger
            ? 'text-emerald-950 hover:bg-emerald-950 hover:text-white'
            : 'text-emerald-950 hover:bg-emerald-50'
    }`;

    return (
        <Link
            href={href}
            method={method}
            as={method ? 'button' : 'a'}
            onClick={onClick}
            className={`${className} w-full text-left`}
        >
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                {icon}
            </span>
            <span>{children}</span>
        </Link>
    );
}