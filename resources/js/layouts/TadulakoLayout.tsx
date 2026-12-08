import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Compass,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Mountain,
    QrCode,
    Ticket,
    User as UserIcon,
    X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Auth } from '@/types';

interface Props {
    children: ReactNode;
}

export default function TadulakoLayout({ children }: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        router.post(user?.role === 'admin' ? '/admin/logout' : '/logout');
    };

    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '/';
    const isActive = (prefix: string) =>
        prefix === '/' ? currentPath === '/' : currentPath.startsWith(prefix);

    return (
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0B1F2A]">
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-10">
                        <Link
                            href="/"
                            className="group flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F2A] text-white shadow-xs transition group-hover:bg-[#0F766E]">
                                <Compass className="h-5 w-5" />
                            </div>
                            <div className="leading-tight">
                                <span className="block text-sm font-extrabold tracking-[0.12em] text-[#0B1F2A] uppercase">
                                    Tadulako Eksplor
                                </span>
                                <span className="block text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    Sulawesi Tengah
                                </span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex">
                            <Link
                                href="/"
                                className={`rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                    isActive('/')
                                        ? 'bg-[#0B1F2A] text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                }`}
                            >
                                Beranda
                            </Link>
                            <Link
                                href="/destinations"
                                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                    isActive('/destinations')
                                        ? 'bg-[#0B1F2A] text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                }`}
                            >
                                <MapPin className="h-3.5 w-3.5" />
                                Destinasi (285)
                            </Link>

                            {user && (
                                <Link
                                    href="/my-bookings"
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                        isActive('/my-bookings')
                                            ? 'bg-[#0B1F2A] text-white'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                    }`}
                                >
                                    <Ticket className="h-3.5 w-3.5" />
                                    Tiket Saya
                                </Link>
                            )}

                            {(user?.role === 'partner' ||
                                user?.role === 'admin') && (
                                <>
                                    <Link
                                        href="/partner/dashboard"
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                            isActive('/partner/dashboard') ||
                                            isActive('/partner/destinations')
                                                ? 'bg-[#0F766E] text-white'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                        }`}
                                    >
                                        <LayoutDashboard className="h-3.5 w-3.5" />
                                        Portal Mitra
                                    </Link>
                                    <Link
                                        href="/partner/scanner"
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                            isActive('/partner/scanner')
                                                ? 'bg-[#0F766E] text-white'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                        }`}
                                    >
                                        <QrCode className="h-3.5 w-3.5" />
                                        Scan QR
                                    </Link>
                                </>
                            )}

                            {user?.role === 'admin' && (
                                <Link
                                    href="/admin/analytics"
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                                        isActive('/admin')
                                            ? 'bg-amber-50 text-[#D97706]'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F2A]'
                                    }`}
                                >
                                    <BarChart3 className="h-3.5 w-3.5" />
                                    Big Data (20 Chart)
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="hidden items-center gap-3 md:flex">
                        {user ? (
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                                    <UserIcon className="h-4 w-4 text-[#0F766E]" />
                                    <span className="max-w-[140px] truncate text-xs font-semibold text-slate-800">
                                        {user.name}
                                    </span>
                                    <span className="rounded-full bg-[#0B1F2A]/10 px-2 py-0.5 text-[10px] font-bold text-[#0B1F2A] uppercase">
                                        {user.role}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Keluar
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2.5">
                                <Link
                                    href="/login"
                                    className="rounded-full px-4 py-2 text-xs font-semibold tracking-wider text-slate-700 uppercase transition hover:bg-slate-100"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-[#0B1F2A] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase shadow-xs transition hover:bg-[#0F766E]"
                                >
                                    Daftar Wisatawan
                                </Link>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                    >
                        {mobileOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="space-y-2 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                        <Link
                            href="/"
                            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Beranda
                        </Link>
                        <Link
                            href="/destinations"
                            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Eksplorasi 285 Destinasi
                        </Link>
                        {user ? (
                            <>
                                <Link
                                    href="/my-bookings"
                                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Tiket Saya
                                </Link>
                                {(user.role === 'partner' ||
                                    user.role === 'admin') && (
                                    <>
                                        <Link
                                            href="/partner/dashboard"
                                            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Portal Mitra
                                        </Link>
                                        <Link
                                            href="/partner/scanner"
                                            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Scanner QR Check-In
                                        </Link>
                                    </>
                                )}
                                {user.role === 'admin' && (
                                    <Link
                                        href="/admin/analytics"
                                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#D97706] hover:bg-amber-50"
                                    >
                                        Big Data Analytics (20 Chart)
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    Keluar ({user.name})
                                </button>
                            </>
                        ) : (
                            <div className="flex gap-2 pt-2">
                                <Link
                                    href="/login"
                                    className="flex-1 rounded-full border border-slate-200 py-2 text-center text-sm font-medium"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="flex-1 rounded-full bg-[#0B1F2A] py-2 text-center text-sm font-semibold text-white"
                                >
                                    Daftar
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </header>

            <main className="flex-1">{children}</main>

            <footer className="mt-16 border-t border-slate-800 bg-[#071821] text-slate-300">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                        <div className="space-y-3 md:col-span-2">
                            <div className="flex items-center gap-2.5 text-white">
                                <Compass className="h-5 w-5 text-emerald-400" />
                                <span className="text-sm font-extrabold tracking-[0.15em] uppercase">
                                    Tadulako Eksplor
                                </span>
                            </div>
                            <p className="max-w-md text-xs leading-relaxed text-slate-400">
                                Portal resmi e-ticketing dan panduan perjalanan
                                Sulawesi Tengah. Menjelajahi 285 destinasi
                                pesisir, danau, dan 7 gunung di 13
                                kabupaten/kota dengan kuota terkendali.
                            </p>
                        </div>
                        <div className="space-y-2.5">
                            <h4 className="text-[11px] font-bold tracking-wider text-white uppercase">
                                Eksplorasi
                            </h4>
                            <ul className="space-y-1.5 text-xs text-slate-400">
                                <li>
                                    <Link
                                        href="/destinations"
                                        className="hover:text-white"
                                    >
                                        Semua 285 Destinasi
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/destinations?mountain=1"
                                        className="hover:text-white"
                                    >
                                        7 Gunung &amp; SIMAKSI
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/destinations?onsite=1"
                                        className="hover:text-white"
                                    >
                                        Penginapan On-Site
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div className="space-y-2.5">
                            <h4 className="text-[11px] font-bold tracking-wider text-white uppercase">
                                Layanan Wisatawan
                            </h4>
                            <ul className="space-y-1.5 text-xs text-slate-400">
                                <li>
                                    <Link
                                        href="/login"
                                        className="hover:text-white"
                                    >
                                        Masuk Wisatawan &amp; Mitra
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/register"
                                        className="hover:text-white"
                                    >
                                        Daftar Akun Baru
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/my-bookings"
                                        className="hover:text-white"
                                    >
                                        E-Ticket &amp; Jadwal Saya
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
                        <div className="flex items-center gap-2">
                            <Mountain className="h-4 w-4 text-emerald-400" />
                            <span>
                                &copy; 2026 Tadulako Eksplor — Sulawesi Tengah
                                Tourism Gateway
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span>285 Destinasi</span>
                            <span>&bull;</span>
                            <span>7 Gunung &amp; SIMAKSI</span>
                            <span>&bull;</span>
                            <span>13 Kab/Kota</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
