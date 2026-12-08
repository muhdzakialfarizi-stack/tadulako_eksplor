import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    ChevronsLeft,
    ChevronsRight,
    Compass,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Mountain,
    QrCode,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import { useState, type ComponentType, type ReactNode } from 'react';
import type { Auth } from '@/types';

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface Props {
    title: string;
    breadcrumbs?: BreadcrumbItem[];
    children: ReactNode;
}

interface NavItem {
    label: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    active: boolean;
}

interface NavGroup {
    heading?: string;
    items: NavItem[];
}

export default function AdminLayout({
    title,
    breadcrumbs = [],
    children,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const user = auth?.user;
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const currentUrl =
        typeof window !== 'undefined'
            ? window.location.pathname + window.location.search
            : '/admin/analytics';
    const currentPath =
        typeof window !== 'undefined'
            ? window.location.pathname
            : '/admin/analytics';

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    const isMountainFilter =
        currentPath.startsWith('/admin/destinations') &&
        currentUrl.includes('mountain=1');

    const navGroups: NavGroup[] = [
        {
            items: [
                {
                    label: 'Analitik Big Data',
                    href: '/admin/analytics',
                    icon: BarChart3,
                    active: currentPath.startsWith('/admin/analytics'),
                },
            ],
        },
        {
            heading: 'DESTINASI',
            items: [
                {
                    label: 'Kelola Destinasi',
                    href: '/admin/destinations',
                    icon: MapPin,
                    active:
                        currentPath.startsWith('/admin/destinations') &&
                        !isMountainFilter,
                },
                {
                    label: '7 Gunung & SIMAKSI',
                    href: '/admin/destinations?mountain=1',
                    icon: Mountain,
                    active: isMountainFilter,
                },
            ],
        },
        {
            heading: 'MITRA & CHECK-IN',
            items: [
                {
                    label: 'Portal Mitra',
                    href: '/partner/dashboard',
                    icon: LayoutDashboard,
                    active: currentPath.startsWith('/partner/dashboard'),
                },
                {
                    label: 'Kuota & Jalur',
                    href: '/partner/destinations',
                    icon: SlidersHorizontal,
                    active: currentPath.startsWith('/partner/destinations'),
                },
                {
                    label: 'Scanner QR',
                    href: '/partner/scanner',
                    icon: QrCode,
                    active: currentPath.startsWith('/partner/scanner'),
                },
            ],
        },
    ];

    const userInitial = (user?.name?.trim()?.charAt(0) || 'A').toUpperCase();

    const renderSidebarContent = (isMobile = false) => {
        const isCompact = !isMobile && collapsed;

        return (
            <div className="flex h-full flex-col bg-[#0B1324] text-slate-200">
                {/* Top Brand Row */}
                <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
                    <Link
                        href="/admin/analytics"
                        className="flex items-center gap-2.5 overflow-hidden"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B1324] shadow-sm">
                            <Compass className="h-5 w-5 text-emerald-600" />
                        </div>
                        {!isCompact && (
                            <div className="truncate leading-tight">
                                <span className="block truncate text-sm font-bold text-white">
                                    Tadulako
                                </span>
                                <span className="block truncate text-[11px] font-medium text-slate-400">
                                    Eksplor Admin
                                </span>
                            </div>
                        )}
                    </Link>

                    {isMobile ? (
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                            aria-label="Tutup menu"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setCollapsed(!collapsed)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            aria-label={
                                collapsed
                                    ? 'Perluas sidebar'
                                    : 'Ciutkan sidebar'
                            }
                        >
                            {collapsed ? (
                                <ChevronsRight className="h-4 w-4" />
                            ) : (
                                <ChevronsLeft className="h-4 w-4" />
                            )}
                        </button>
                    )}
                </div>

                {/* Admin Profile Box */}
                <div className="border-b border-slate-800/80 px-3 py-3.5">
                    <div
                        className={`flex items-center gap-3 rounded-xl bg-slate-800/60 p-2.5 ${
                            isCompact ? 'justify-center' : ''
                        }`}
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20 text-sm font-bold text-emerald-400">
                            {userInitial}
                        </div>
                        {!isCompact && (
                            <div className="min-w-0 flex-1 leading-tight">
                                <p className="truncate text-xs font-semibold text-white">
                                    {user?.name || 'Administrator'}
                                </p>
                                <p className="truncate text-[11px] text-slate-400">
                                    Super Admin
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation Groups */}
                <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                    {navGroups.map((group, groupIndex) => (
                        <div key={groupIndex} className="space-y-1">
                            {group.heading && !isCompact && (
                                <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    {group.heading}
                                </p>
                            )}
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() =>
                                            isMobile && setMobileOpen(false)
                                        }
                                        title={
                                            isCompact ? item.label : undefined
                                        }
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                                            isCompact ? 'justify-center' : ''
                                        } ${
                                            item.active
                                                ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-950/30'
                                                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        {!isCompact && (
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* Bottom Logout Action */}
                <div className="border-t border-slate-800/80 p-3">
                    <button
                        type="button"
                        onClick={handleLogout}
                        title={isCompact ? 'Keluar' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 ${
                            isCompact ? 'justify-center' : ''
                        }`}
                    >
                        <LogOut className="h-4 w-4 shrink-0" />
                        {!isCompact && <span>Keluar</span>}
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
            {/* Desktop Left Sidebar */}
            <aside
                className={`hidden shrink-0 transition-all duration-200 lg:block ${
                    collapsed ? 'w-20' : 'w-64'
                }`}
            >
                <div className="sticky top-0 h-screen">
                    {renderSidebarContent(false)}
                </div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-64 max-w-[80vw] shadow-2xl">
                        {renderSidebarContent(true)}
                    </aside>
                </div>
            )}

            {/* Right Main Column */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Top White Header Bar */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="truncate text-base font-bold text-slate-900">
                                {title}
                            </h1>
                            {breadcrumbs.length > 0 && (
                                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                    {breadcrumbs.map((crumb, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            {idx > 0 && (
                                                <span className="text-slate-300">
                                                    &gt;
                                                </span>
                                            )}
                                            {crumb.href ? (
                                                <Link
                                                    href={crumb.href}
                                                    className="hover:text-emerald-600"
                                                >
                                                    {crumb.label}
                                                </Link>
                                            ) : (
                                                <span className="font-medium text-slate-700">
                                                    {crumb.label}
                                                </span>
                                            )}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span
                            className="hidden h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 sm:inline-flex"
                            title="Notifikasi Sistem"
                        >
                            <Bell className="h-4 w-4" />
                        </span>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                            <span>Lihat Website</span>
                        </Link>
                    </div>
                </header>

                {/* Main Page Content */}
                <main className="flex-1 p-4 sm:p-6">{children}</main>

                {/* Bottom Footer */}
                <footer className="border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
                    <div className="flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
                        <span>&copy; 2026 Tadulako Eksplor Admin Panel</span>
                        <span>Laravel 13 + React + Inertia</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
