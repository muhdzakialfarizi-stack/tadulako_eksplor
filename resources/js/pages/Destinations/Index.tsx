import { Head, Link, router } from '@inertiajs/react';
import {
    BedDouble,
    Car,
    Filter,
    LayoutGrid,
    Map as MapIcon,
    MapPin,
    Mountain,
    RotateCcw,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import InteractiveMap, { type MapMarkerItem } from '@/components/Tadulako/InteractiveMap';
import { DestinationSkeletonGrid } from '@/components/Tadulako/SkeletonCard';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import { formatRupiah, MOUNTAIN_STATUS_META, VEHICLE_LABELS } from '@/lib/formatters';
import type { Destination } from '@/types/tadulako';

interface PaginatedDestinations {
    data: Destination[];
    current_page: number;
    last_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    destinations: PaginatedDestinations;
    mapMarkers: MapMarkerItem[];
    filters: {
        search: string;
        regency: string;
        category: string;
        max_price: number | null;
        onsite: boolean;
        mountain: boolean;
    };
    regencies: string[];
    categories: string[];
    totalMatching: number;
}

export default function DestinationsIndex({
    destinations,
    mapMarkers,
    filters,
    regencies,
    categories,
    totalMatching,
}: Props) {
    const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
    const [loading, setLoading] = useState(false);

    const [search, setSearch] = useState(filters.search || '');
    const [regency, setRegency] = useState(filters.regency || '');
    const [category, setCategory] = useState(filters.category || '');
    const [maxPrice, setMaxPrice] = useState<string>(filters.max_price ? String(filters.max_price) : '');
    const [onsite, setOnsite] = useState<boolean>(filters.onsite || false);
    const [mountain, setMountain] = useState<boolean>(filters.mountain || false);

    const applyFilters = (overrides?: Partial<typeof filters>) => {
        const params = {
            search: overrides?.search ?? (search || undefined),
            regency: overrides?.regency ?? (regency || undefined),
            category: overrides?.category ?? (category || undefined),
            max_price: overrides?.max_price ?? (maxPrice ? Number(maxPrice) : undefined),
            onsite: overrides?.onsite ?? (onsite ? 1 : undefined),
            mountain: overrides?.mountain ?? (mountain ? 1 : undefined),
        };

        setLoading(true);
        router.get('/destinations', params, {
            preserveState: true,
            onFinish: () => setLoading(false),
        });
    };

    const resetFilters = () => {
        setSearch('');
        setRegency('');
        setCategory('');
        setMaxPrice('');
        setOnsite(false);
        setMountain(false);
        setLoading(true);
        router.get('/destinations', {}, { onFinish: () => setLoading(false) });
    };

    return (
        <TadulakoLayout>
            <Head title="Katalog 285 Destinasi Sulawesi Tengah" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                            Katalog Wisata Sulawesi Tengah
                        </h1>
                        <p className="text-sm text-[#64748B]">
                            Menampilkan <strong className="text-[#0F766E]">{totalMatching}</strong> destinasi sesuai filter Anda (dari total 285 destinasi).
                        </p>
                    </div>

                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                                viewMode === 'grid'
                                    ? 'bg-[#0F766E] text-white'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                            Grid Kartu
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('map')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                                viewMode === 'map'
                                    ? 'bg-[#0F766E] text-white'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <MapIcon className="h-4 w-4" />
                            Peta Interaktif ({totalMatching})
                        </button>
                    </div>
                </div>

                {/* Filter Panel */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters();
                    }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama destinasi..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#0F766E] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <select
                            value={regency}
                            onChange={(e) => setRegency(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#0F766E] focus:bg-white focus:outline-none"
                        >
                            <option value="">Semua 13 Kabupaten/Kota</option>
                            {regencies.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>

                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#0F766E] focus:bg-white focus:outline-none"
                        >
                            <option value="">Semua Kategori Wisata</option>
                            {categories.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>

                        <select
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#0F766E] focus:bg-white focus:outline-none"
                        >
                            <option value="">Semua Rentang Harga</option>
                            <option value="15000">Maksimal Rp 15.000</option>
                            <option value="25000">Maksimal Rp 25.000</option>
                            <option value="50000">Maksimal Rp 50.000</option>
                        </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-4">
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={onsite}
                                    onChange={(e) => setOnsite(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#D97706] focus:ring-[#D97706]"
                                />
                                <BedDouble className="h-4 w-4 text-[#D97706]" />
                                Tersedia Penginapan On-Site
                            </label>

                            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={mountain}
                                    onChange={(e) => setMountain(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
                                />
                                <Mountain className="h-4 w-4 text-[#0F766E]" />
                                Khusus Gunung (SIMAKSI)
                            </label>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
                            >
                                <Filter className="h-3.5 w-3.5" />
                                Terapkan Filter
                            </button>
                        </div>
                    </div>
                </form>

                {/* Content: Skeleton / Map / Grid */}
                {loading ? (
                    <DestinationSkeletonGrid count={6} />
                ) : viewMode === 'map' ? (
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                            <span className="font-semibold text-slate-900">Legenda Peta:</span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-3 w-3 rounded-full bg-[#0F766E]" /> Destinasi Reguler
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-3 w-3 rounded-full bg-[#D97706]" /> Tersedia Penginapan On-Site
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-3 w-3 rounded-full bg-[#DC2626]" /> Destinasi Gunung (SIMAKSI)
                            </span>
                        </div>
                        <InteractiveMap markers={mapMarkers} heightClass="h-[560px]" />
                    </div>
                ) : destinations.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                        <MapPin className="mx-auto h-10 w-10 text-slate-300" />
                        <h3 className="mt-3 font-bold text-slate-800">Tidak ada destinasi yang cocok</h3>
                        <p className="mt-1 text-sm text-[#64748B]">
                            Coba ubah kata kunci pencarian atau reset filter wilayah/kategori.
                        </p>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-4 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
                        >
                            Tampilkan Semua 285 Destinasi
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {destinations.data.map((dest) => {
                                const mountainMeta = dest.is_mountain
                                    ? MOUNTAIN_STATUS_META[dest.mountain_status ?? 'open']
                                    : null;

                                return (
                                    <Link
                                        key={dest.id}
                                        href={`/destinations/${dest.slug}`}
                                        className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md flex flex-col"
                                    >
                                        <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                                            <img
                                                src={dest.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'}
                                                alt={dest.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                                <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-xs">
                                                    {dest.category}
                                                </span>
                                                {dest.has_onsite_lodging && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <BedDouble className="h-3 w-3" />
                                                        Penginapan di Lokasi
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="inline-flex items-center gap-1 font-medium text-[#0284C7]">
                                                        <MapPin className="h-3.5 w-3.5" />
                                                        {dest.regency}
                                                    </span>
                                                    <span className="text-[11px] text-[#64748B]">
                                                        {dest.distance_from_palu_km} km dari Palu
                                                    </span>
                                                </div>

                                                <h3 className="font-bold text-slate-900 group-hover:text-[#0F766E] line-clamp-1">
                                                    {dest.name}
                                                </h3>

                                                {mountainMeta && (
                                                    <div className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${mountainMeta.className}`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${mountainMeta.dotColor}`} />
                                                        {mountainMeta.label}
                                                    </div>
                                                )}

                                                {dest.primary_vehicle_recommendation && (
                                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-1">
                                                        <Car className="h-3.5 w-3.5 text-[#0F766E]" />
                                                        <span>
                                                            Rekomendasi:{' '}
                                                            <strong>
                                                                {VEHICLE_LABELS[dest.primary_vehicle_recommendation.vehicle_type] ||
                                                                    dest.primary_vehicle_recommendation.vehicle_type}
                                                            </strong>
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                                                <div>
                                                    <span className="text-[11px] text-[#64748B] block">
                                                        Kuota {dest.daily_quota}/hari
                                                    </span>
                                                    <span className="font-bold text-[#0F766E]">
                                                        {formatRupiah(dest.ticket_price)}
                                                    </span>
                                                </div>
                                                <span className="rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] group-hover:bg-[#0F766E] group-hover:text-white transition">
                                                    Detail &amp; Pesan
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {destinations.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
                                {destinations.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        disabled={!link.url || link.active}
                                        onClick={() => link.url && router.visit(link.url, { preserveScroll: false })}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            link.active
                                                ? 'bg-[#0F766E] text-white'
                                                : link.url
                                                  ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                  : 'text-slate-300 cursor-not-allowed'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </TadulakoLayout>
    );
}
