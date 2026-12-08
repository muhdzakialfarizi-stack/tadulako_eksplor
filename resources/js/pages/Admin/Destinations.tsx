import { Head, Link, router } from '@inertiajs/react';
import {
    BarChart3,
    CircleDollarSign,
    Mountain,
    Pencil,
    Save,
    Search,
    TrendingUp,
    Wallet,
    X,
} from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { formatNumber, formatRupiah } from '@/lib/formatters';
import type { Destination } from '@/types/tadulako';

interface Props {
    destinations: {
        data: (Destination & {
            partner?: { id: number; name: string; email: string } | null;
        })[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    partners: { id: number; name: string; email: string }[];
    regencies: string[];
    filters: { search: string; regency: string; mountain: boolean };
    commissionSummary: {
        gross_revenue: number;
        platform_commission: number;
        partner_net: number;
    };
}

export default function AdminDestinations({
    destinations,
    partners,
    regencies,
    filters,
    commissionSummary,
}: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [regency, setRegency] = useState(filters.regency || '');
    const [mountain, setMountain] = useState(filters.mountain || false);

    const [editing, setEditing] = useState<Destination | null>(null);
    const [partnerId, setPartnerId] = useState<string>('');
    const [ticketPrice, setTicketPrice] = useState(15000);
    const [dailyQuota, setDailyQuota] = useState(100);
    const [isActive, setIsActive] = useState(true);
    const [mountainStatus, setMountainStatus] = useState<
        'open' | 'caution' | 'closed'
    >('open');

    const applyFilter = (
        e?: React.FormEvent,
        overrides?: Partial<typeof filters>,
    ) => {
        if (e) e.preventDefault();
        const nextSearch = overrides?.search ?? search;
        const nextRegency = overrides?.regency ?? regency;
        const nextMountain = overrides?.mountain ?? mountain;

        router.get('/admin/destinations', {
            search: nextSearch || undefined,
            regency: nextRegency || undefined,
            mountain: nextMountain ? 1 : undefined,
        });
    };

    const resetFilter = () => {
        setSearch('');
        setRegency('');
        setMountain(false);
        router.get('/admin/destinations');
    };

    const startEdit = (d: Destination) => {
        setEditing(d);
        setPartnerId(d.partner_id ? String(d.partner_id) : '');
        setTicketPrice(d.ticket_price);
        setDailyQuota(d.daily_quota);
        setIsActive(d.is_active);
        setMountainStatus(d.mountain_status ?? 'open');
    };

    const saveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        router.patch(
            `/admin/destinations/${editing.id}`,
            {
                partner_id: partnerId ? Number(partnerId) : null,
                ticket_price: ticketPrice,
                daily_quota: dailyQuota,
                is_active: isActive,
                mountain_status: editing.is_mountain ? mountainStatus : null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setEditing(null),
            },
        );
    };

    const hasActiveFilter = Boolean(
        filters.search || filters.regency || filters.mountain,
    );

    return (
        <AdminLayout
            title="Destinasi"
            breadcrumbs={[
                { label: 'Dashboard', href: '/admin/analytics' },
                { label: 'Destinasi' },
            ]}
        >
            <Head title="Manajemen Destinasi — Admin" />

            <div className="space-y-6">
                {/* Page Header Row */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                Manajemen Destinasi
                            </h2>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {mountain
                                    ? 'Mode 7 Gunung'
                                    : 'Segmentasi Aktif'}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                            {formatNumber(destinations.total)} destinasi
                            terdaftar &bull; Pengaturan harga tiket, kuota
                            harian, status jalur gunung, &amp; pembagian komisi
                            5%.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/admin/analytics"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            <BarChart3 className="h-4 w-4 text-slate-500" />
                            Analitik
                        </Link>
                        <button
                            type="button"
                            onClick={() => {
                                const next = !mountain;
                                setMountain(next);
                                applyFilter(undefined, { mountain: next });
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-xs transition ${
                                mountain
                                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                            }`}
                        >
                            <Mountain className="h-4 w-4" />
                            {mountain ? 'Tampilkan Semua' : 'Filter 7 Gunung'}
                        </button>
                    </div>
                </div>

                {/* 3 Summary Cards (Matched to Reference Layout) */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border-2 border-emerald-500/80 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                PENDAPATAN KOTOR (PAID)
                            </div>
                            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                Aktif
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="text-2xl font-extrabold text-slate-900">
                                {formatRupiah(commissionSummary.gross_revenue)}
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-500">
                            Total akumulasi transaksi tiket terbayar di seluruh
                            13 kabupaten/kota.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                                <span className="h-2 w-2 rounded-full bg-blue-500" />
                                KOMISI PLATFORM (5%)
                            </div>
                            <Link
                                href="/admin/analytics"
                                className="text-[11px] font-medium text-slate-400 hover:text-blue-600"
                            >
                                Lihat Analitik &rarr;
                            </Link>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="text-2xl font-extrabold text-slate-900">
                                {formatRupiah(
                                    commissionSummary.platform_commission,
                                )}
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <CircleDollarSign className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-500">
                            Pendapatan bersih pengelola platform Tadulako
                            Eksplor dari fee 5%.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-amber-700 uppercase">
                                <span className="h-2 w-2 rounded-full bg-amber-500" />
                                PENDAPATAN BERSIH MITRA (95%)
                            </div>
                            <Link
                                href="/partner/dashboard"
                                className="text-[11px] font-medium text-slate-400 hover:text-amber-600"
                            >
                                Portal Mitra &rarr;
                            </Link>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="text-2xl font-extrabold text-slate-900">
                                {formatRupiah(commissionSummary.partner_net)}
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <Wallet className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-500">
                            Alokasi hak pendapatan pengelola destinasi lokal
                            Sulawesi Tengah.
                        </p>
                    </div>
                </div>

                {/* Filter Bar Card */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                    <form
                        onSubmit={(e) => applyFilter(e)}
                        className="flex flex-wrap items-center gap-3"
                    >
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama destinasi atau kode DTW..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                            />
                        </div>
                        <select
                            value={regency}
                            onChange={(e) => {
                                const next = e.target.value;
                                setRegency(next);
                                applyFilter(undefined, { regency: next });
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                        >
                            <option value="">Semua Kab/Kota</option>
                            {regencies.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
                            <input
                                type="checkbox"
                                checked={mountain}
                                onChange={(e) => {
                                    const next = e.target.checked;
                                    setMountain(next);
                                    applyFilter(undefined, { mountain: next });
                                }}
                                className="h-3.5 w-3.5 rounded accent-emerald-600"
                            />
                            Khusus 7 Gunung
                        </label>
                        <button
                            type="submit"
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                            Cari
                        </button>
                        {hasActiveFilter && (
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <X className="h-3.5 w-3.5" />
                                Reset Filter
                            </button>
                        )}
                    </form>

                    {hasActiveFilter && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2 text-slate-500">
                                <span>Menyaring data:</span>
                                {filters.mountain && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Khusus 7 Gunung
                                    </span>
                                )}
                                {filters.regency && (
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                                        {filters.regency}
                                    </span>
                                )}
                                {filters.search && (
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                                        &ldquo;{filters.search}&rdquo;
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={resetFilter}
                                className="font-semibold text-slate-600 underline hover:text-slate-900"
                            >
                                Tampilkan Semua
                            </button>
                        </div>
                    )}
                </div>

                {/* Edit Panel */}
                {editing && (
                    <form
                        onSubmit={saveEdit}
                        className="space-y-4 rounded-2xl border-2 border-emerald-500 bg-white p-5 shadow-md"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900">
                                Edit Destinasi: {editing.name} (
                                {editing.regency})
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                            <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                    Mitra Pengelola
                                </label>
                                <select
                                    value={partnerId}
                                    onChange={(e) =>
                                        setPartnerId(e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                                >
                                    <option value="">
                                        -- Belum Ditugaskan --
                                    </option>
                                    {partners.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                    Harga Tiket (Rp)
                                </label>
                                <input
                                    type="number"
                                    value={ticketPrice}
                                    onChange={(e) =>
                                        setTicketPrice(Number(e.target.value))
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                    Kuota Harian
                                </label>
                                <input
                                    type="number"
                                    value={dailyQuota}
                                    onChange={(e) =>
                                        setDailyQuota(Number(e.target.value))
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                                />
                            </div>
                            {editing.is_mountain ? (
                                <div>
                                    <label className="text-[11px] font-bold text-slate-600">
                                        Status Jalur Gunung
                                    </label>
                                    <select
                                        value={mountainStatus}
                                        onChange={(e) =>
                                            setMountainStatus(
                                                e.target.value as
                                                    | 'open'
                                                    | 'caution'
                                                    | 'closed',
                                            )
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                                    >
                                        <option value="open">Buka</option>
                                        <option value="caution">Waspada</option>
                                        <option value="closed">Tutup</option>
                                    </select>
                                </div>
                            ) : (
                                <div className="flex items-end pb-2">
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold">
                                        <input
                                            type="checkbox"
                                            checked={isActive}
                                            onChange={(e) =>
                                                setIsActive(e.target.checked)
                                            }
                                            className="h-4 w-4 rounded accent-emerald-600"
                                        />
                                        Aktif
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                                <Save className="h-3.5 w-3.5" />
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                )}

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    <th className="py-3.5 pr-3 pl-5">
                                        Destinasi
                                    </th>
                                    <th className="px-3 py-3.5">
                                        Kategori &amp; Wilayah
                                    </th>
                                    <th className="px-3 py-3.5">Harga Tiket</th>
                                    <th className="px-3 py-3.5">
                                        Kuota Harian
                                    </th>
                                    <th className="px-3 py-3.5">
                                        Mitra Pengelola
                                    </th>
                                    <th className="px-3 py-3.5">Status</th>
                                    <th className="py-3.5 pr-5 pl-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {destinations.data.map((d) => (
                                    <tr
                                        key={d.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        <td className="py-3.5 pr-3 pl-5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-900">
                                                    {d.name}
                                                </span>
                                                {d.is_mountain && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                                        <Mountain className="h-3 w-3" />
                                                        Gunung
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                                                {d.external_code}
                                            </div>
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                                {d.category}
                                            </span>
                                            <div className="mt-1 text-[11px] text-slate-500">
                                                {d.regency}
                                            </div>
                                        </td>
                                        <td className="px-3 py-3.5 font-bold text-slate-900">
                                            {formatRupiah(d.ticket_price)}
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                {d.daily_quota} tiket/hari
                                            </span>
                                        </td>
                                        <td className="px-3 py-3.5 text-slate-600">
                                            {d.partner?.name || (
                                                <span className="text-slate-400">
                                                    Belum ditugaskan
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    d.is_active
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {d.is_active
                                                    ? 'Aktif'
                                                    : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="py-3.5 pr-5 pl-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(d)}
                                                title="Edit destinasi"
                                                className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-100 px-5 py-4">
                        {destinations.links.map((link, idx) => (
                            <button
                                key={idx}
                                type="button"
                                disabled={!link.url || link.active}
                                onClick={() =>
                                    link.url && router.visit(link.url)
                                }
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                    link.active
                                        ? 'bg-emerald-600 text-white'
                                        : link.url
                                          ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                          : 'text-slate-300'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
