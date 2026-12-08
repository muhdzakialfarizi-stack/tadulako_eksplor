import { Deferred, Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    BedDouble,
    Calendar,
    Filter,
    MapPin,
    Percent,
    RefreshCw,
    RotateCcw,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import {
    Tab1View,
    Tab2View,
    Tab3View,
    Tab4View,
    Tab5View,
    type Tab1Data,
    type Tab2Data,
    type Tab3Data,
    type Tab4Data,
    type Tab5Data,
} from '@/components/Charts/BigDataTabs';
import { ChartSkeletonGrid } from '@/components/Tadulako/SkeletonCard';
import AdminLayout from '@/layouts/AdminLayout';
import { formatNumber, formatRupiah } from '@/lib/formatters';

interface Props {
    filters: {
        date_from: string;
        date_to: string;
        regency: string;
    };
    regencies: string[];
    kpis: {
        gross_revenue: number;
        platform_commission: number;
        total_visitors: number;
        paid_bookings: number;
        total_bookings: number;
        cancellation_rate: number;
        destinations_count: number;
        provinces_reached: number;
    };
    tab1?: Tab1Data;
    tab2?: Tab2Data;
    tab3?: Tab3Data;
    tab4?: Tab4Data;
    tab5?: Tab5Data;
}

const TABS = [
    { id: 1, label: '1. Tren & Pendapatan (1–4)', icon: TrendingUp },
    { id: 2, label: '2. Demografi Nasional (5–8)', icon: Users },
    { id: 3, label: '3. Kuota & Gunung (9–12)', icon: Activity },
    { id: 4, label: '4. Pembatalan H-3 (13–16)', icon: Percent },
    { id: 5, label: '5. Kendaraan & Lodging (17–20)', icon: BedDouble },
] as const;

export default function BigDataAnalytics({
    filters,
    regencies,
    kpis,
    tab1,
    tab2,
    tab3,
    tab4,
    tab5,
}: Props) {
    const [activeTab, setActiveTab] = useState<number>(1);
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');
    const [regency, setRegency] = useState(filters.regency || '');
    const [loading, setLoading] = useState(false);

    const applyFilter = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.get(
            '/admin/analytics',
            {
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
                regency: regency || undefined,
            },
            {
                preserveState: true,
                onFinish: () => setLoading(false),
            },
        );
    };

    const resetFilter = () => {
        setDateFrom('');
        setDateTo('');
        setRegency('');
        setLoading(true);
        router.get(
            '/admin/analytics',
            {},
            { onFinish: () => setLoading(false) },
        );
    };

    const refreshCache = () => {
        setLoading(true);
        router.post(
            '/admin/analytics/refresh',
            {},
            { onFinish: () => setLoading(false) },
        );
    };

    return (
        <AdminLayout
            title="Analitik Big Data"
            breadcrumbs={[
                { label: 'Dashboard', href: '/admin/analytics' },
                { label: 'Analitik' },
            ]}
        >
            <Head title="Analitik Big Data (20 Chart) — Admin" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                Dashboard Analitik Big Data
                            </h2>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                20 Chart Aktif
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                            {formatNumber(kpis.destinations_count)} destinasi
                            terdaftar &bull; Agregasi SQL terindeks dengan
                            Laravel Cache + Inertia Deferred Streaming.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/destinations"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            <MapPin className="h-4 w-4 text-slate-500" />
                            Kelola Destinasi
                        </Link>
                        <button
                            type="button"
                            onClick={refreshCache}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                            />
                            Refresh Data
                        </button>
                    </div>
                </div>

                {/* Global Filter Bar */}
                <form
                    onSubmit={applyFilter}
                    className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                    <div className="min-w-[160px] flex-1 space-y-1">
                        <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-[#0F766E]" />
                            Dari Tanggal
                        </label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                        />
                    </div>
                    <div className="min-w-[160px] flex-1 space-y-1">
                        <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-[#0F766E]" />
                            Sampai Tanggal
                        </label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                        />
                    </div>
                    <div className="min-w-[200px] flex-1 space-y-1">
                        <label className="block text-[11px] font-bold text-slate-600">
                            Kabupaten / Kota (13 Wilayah)
                        </label>
                        <select
                            value={regency}
                            onChange={(e) => setRegency(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                        >
                            <option value="">
                                Seluruh Sulawesi Tengah (13 Kab/Kota)
                            </option>
                            {regencies.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={resetFilter}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                            <Filter className="h-3.5 w-3.5" />
                            Filter Global
                        </button>
                    </div>
                </form>

                {loading && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
                        <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-600" />
                    </div>
                )}

                {/* Summary KPI Strip */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    Pendapatan Kotor
                                </div>
                                <div className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                    {formatRupiah(kpis.gross_revenue)}
                                </div>
                                <div className="mt-1 text-xs font-medium text-amber-600">
                                    Komisi 5%:{' '}
                                    {formatRupiah(kpis.platform_commission)}
                                </div>
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <Wallet className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-sky-700 uppercase">
                                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                                    Pengunjung Lunas
                                </div>
                                <div className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                    {formatNumber(kpis.total_visitors)} Orang
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    Dari {formatNumber(kpis.paid_bookings)}{' '}
                                    transaksi sukses
                                </div>
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                                <Users className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-teal-700 uppercase">
                                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                                    Jangkauan Provinsi
                                </div>
                                <div className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                    {kpis.provinces_reached} Provinsi
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    {kpis.destinations_count} Destinasi aktif
                                </div>
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                                <BarChart3 className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-amber-700 uppercase">
                                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                                    Pembatalan H-3
                                </div>
                                <div className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                    {kpis.cancellation_rate}%
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    Dari {formatNumber(kpis.total_bookings)}{' '}
                                    total record log
                                </div>
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <Percent className="h-5 w-5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 5 Tab Navigation */}
                <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
                    {TABS.map((t) => {
                        const Icon = t.icon;
                        const active = activeTab === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setActiveTab(t.id)}
                                className={`inline-flex min-w-[180px] flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                                    active
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{t.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Tab Contents via Inertia Deferred Props */}
                {activeTab === 1 && (
                    <Deferred
                        data="tab1"
                        fallback={<ChartSkeletonGrid count={4} />}
                    >
                        {tab1 ? (
                            <Tab1View data={tab1} />
                        ) : (
                            <ChartSkeletonGrid count={4} />
                        )}
                    </Deferred>
                )}

                {activeTab === 2 && (
                    <Deferred
                        data="tab2"
                        fallback={<ChartSkeletonGrid count={4} />}
                    >
                        {tab2 ? (
                            <Tab2View data={tab2} />
                        ) : (
                            <ChartSkeletonGrid count={4} />
                        )}
                    </Deferred>
                )}

                {activeTab === 3 && (
                    <Deferred
                        data="tab3"
                        fallback={<ChartSkeletonGrid count={4} />}
                    >
                        {tab3 ? (
                            <Tab3View data={tab3} />
                        ) : (
                            <ChartSkeletonGrid count={4} />
                        )}
                    </Deferred>
                )}

                {activeTab === 4 && (
                    <Deferred
                        data="tab4"
                        fallback={<ChartSkeletonGrid count={4} />}
                    >
                        {tab4 ? (
                            <Tab4View data={tab4} />
                        ) : (
                            <ChartSkeletonGrid count={4} />
                        )}
                    </Deferred>
                )}

                {activeTab === 5 && (
                    <Deferred
                        data="tab5"
                        fallback={<ChartSkeletonGrid count={4} />}
                    >
                        {tab5 ? (
                            <Tab5View data={tab5} />
                        ) : (
                            <ChartSkeletonGrid count={4} />
                        )}
                    </Deferred>
                )}
            </div>
        </AdminLayout>
    );
}
