import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BedDouble,
    Car,
    Compass,
    MapPin,
    Mountain,
    Pause,
    Play,
    QrCode,
    Search,
    ShieldCheck,
    Sparkles,
    Sun,
    Waves,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import {
    formatNumber,
    formatRupiah,
    MOUNTAIN_STATUS_META,
} from '@/lib/formatters';
import type { Destination } from '@/types/tadulako';

interface Props {
    featured: Destination[];
    mountains: Destination[];
    regencies: { regency: string; total: number }[];
    categories: { category: string; total: number }[];
    stats: {
        total_destinations: number;
        total_regencies: number;
        total_mountains: number;
        onsite_lodging_count: number;
        total_bookings: number;
    };
}

type PlanMode = 'known' | 'explore';
type SeasonFilter = 'all' | 'bahari' | 'gunung' | 'budaya';

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80';

const HERO_SLIDES = [
    {
        src: '/images/hero/slide-1.webp',
        title: 'Air Terjun Saluopa & Piala',
        subtitle: 'Pesona air terjun bertingkat jernih di Sulawesi Tengah',
    },
    {
        src: '/images/hero/slide-2.jpg',
        title: 'Danau Paisupok',
        subtitle: 'Air sebening kaca di Banggai Kepulauan',
    },
    {
        src: '/images/hero/slide-3.jpg',
        title: 'Panorama Puncak & Teluk Palu',
        subtitle: 'Jalur pendakian dan lanskap perbukitan Tadulako',
    },
    {
        src: '/images/hero/slide-4.jpg',
        title: 'Warisan Sejarah & Budaya',
        subtitle: 'Arsitektur masjid tua bersejarah Sulawesi Tengah',
    },
    {
        src: '/images/hero/slide-5.jpg',
        title: 'Puncak Matantimali, Sigi',
        subtitle: 'Camping ground dengan panorama lampu Kota Palu',
    },
    {
        src: '/images/hero/slide-6.jpg',
        title: 'Danau Poso & Lindu',
        subtitle: 'Keindahan danau pegunungan yang asri dan tenang',
    },
] as const;

export default function Home({
    featured,
    mountains,
    regencies,
    categories,
    stats,
}: Props) {
    const [search, setSearch] = useState('');
    const [regency, setRegency] = useState('');
    const [planMode, setPlanMode] = useState<PlanMode>('known');
    const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>('all');
    const [activeSlide, setActiveSlide] = useState(0);
    const [slidePlaying, setSlidePlaying] = useState(true);

    useEffect(() => {
        if (!slidePlaying) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
        }, 2500);

        return () => window.clearInterval(timer);
    }, [slidePlaying]);

    const currentSlide = HERO_SLIDES[activeSlide];

    const handleHeroSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/destinations', {
            search: search || undefined,
            regency: regency || undefined,
        });
    };

    const filteredFeatured = featured.filter((dest) => {
        if (seasonFilter === 'all') return true;
        const cat = dest.category.toLowerCase();
        if (seasonFilter === 'bahari') {
            return (
                cat.includes('pantai') ||
                cat.includes('pulau') ||
                cat.includes('bahari') ||
                cat.includes('laut') ||
                cat.includes('danau')
            );
        }
        if (seasonFilter === 'gunung') {
            return (
                dest.is_mountain ||
                cat.includes('gunung') ||
                cat.includes('alam') ||
                cat.includes('air terjun')
            );
        }
        return (
            cat.includes('budaya') ||
            cat.includes('sejarah') ||
            cat.includes('religi') ||
            cat.includes('desa')
        );
    });

    const spotlightList =
        filteredFeatured.length > 0 ? filteredFeatured : featured;
    const primarySpotlight = spotlightList[0];
    const secondarySpotlights = spotlightList.slice(1);

    return (
        <TadulakoLayout>
            <Head title="Beranda — Tadulako Eksplor Sulawesi Tengah" />

            {/* Full-Screen Cinematic 6-Photo Slideshow Hero (Visit Greenland Style) */}
            <section className="relative flex min-h-[calc(100vh-4.5rem)] items-center overflow-hidden bg-[#071821] text-white">
                {/* Full-Bleed Sliding 6-Photo Track (2.5s delay) */}
                <div
                    className="pointer-events-none absolute inset-0 flex h-full w-full transition-transform duration-700 ease-in-out"
                    style={{
                        transform: `translateX(-${activeSlide * 100}%)`,
                    }}
                >
                    {HERO_SLIDES.map((slide, idx) => (
                        <div
                            key={slide.src}
                            className="h-full min-w-full shrink-0 overflow-hidden"
                        >
                            <img
                                src={slide.src}
                                alt={slide.title}
                                className={`h-full w-full object-cover brightness-105 contrast-[1.03] transition-transform duration-[2500ms] ease-linear ${
                                    idx === activeSlide
                                        ? 'scale-105'
                                        : 'scale-100'
                                }`}
                            />
                        </div>
                    ))}
                </div>

                {/* Light Directional Scrims for Sharp Readability */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071821]/75 via-[#071821]/30 to-transparent" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071821]/80 via-transparent to-[#071821]/25" />

                <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                    {/* Top Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#071821]/50 px-4 py-1.5 text-[11px] font-bold tracking-[0.18em] text-teal-100 uppercase backdrop-blur-md">
                            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                            Official Sulawesi Tengah Travel Gateway
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#071821]/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                                {currentSlide.title} &bull; {activeSlide + 1}/
                                {HERO_SLIDES.length}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSlidePlaying((prev) => !prev)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#071821]/55 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#071821]/80"
                            >
                                {slidePlaying ? (
                                    <>
                                        <Pause className="h-3.5 w-3.5 text-emerald-300" />
                                        Jeda
                                    </>
                                ) : (
                                    <>
                                        <Play className="h-3.5 w-3.5 text-emerald-300" />
                                        Putar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Center Block: Headline, Subtitle & Dual Planning Switcher */}
                    <div className="max-w-4xl space-y-6">
                        <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] sm:text-6xl">
                            Jadilah Penjelajah di{' '}
                            <span className="text-emerald-300">
                                Bumi Tadulako.
                            </span>
                        </h1>

                        <p className="max-w-2xl text-base leading-relaxed text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)] sm:text-lg">
                            Panduan resmi dan reservasi tiket masuk{' '}
                            {formatNumber(stats.total_destinations)} destinasi
                            Sulawesi Tengah—dari pulau eksotis Togean &amp;
                            Banggai hingga 7 puncak gunung dengan kuota
                            terkendali.
                        </p>

                        {/* Visit Greenland-style Dual Planning Switcher */}
                        <div className="pt-2">
                            <div className="mb-3 inline-flex rounded-full border border-white/25 bg-[#071821]/55 p-1 backdrop-blur-md">
                                <button
                                    type="button"
                                    onClick={() => setPlanMode('known')}
                                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                        planMode === 'known'
                                            ? 'bg-white text-[#071821] shadow-xs'
                                            : 'text-slate-200 hover:text-white'
                                    }`}
                                >
                                    Saya Sudah Tahu Tujuan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPlanMode('explore')}
                                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                        planMode === 'explore'
                                            ? 'bg-white text-[#071821] shadow-xs'
                                            : 'text-slate-200 hover:text-white'
                                    }`}
                                >
                                    Belum Tahu Tujuan? (Inspirasi)
                                </button>
                            </div>

                            {planMode === 'known' ? (
                                <form
                                    onSubmit={handleHeroSearch}
                                    className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row sm:items-center"
                                >
                                    <div className="flex flex-1 items-center gap-2.5 px-3">
                                        <Search className="h-5 w-5 shrink-0 text-slate-400" />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Cari Danau Paisupok, Togean, Nokilalaki..."
                                            className="w-full border-0 bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                                        />
                                    </div>
                                    <div className="h-px bg-slate-200 sm:h-8 sm:w-px" />
                                    <select
                                        value={regency}
                                        onChange={(e) =>
                                            setRegency(e.target.value)
                                        }
                                        className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none sm:w-56"
                                    >
                                        <option value="">
                                            Semua 13 Kab/Kota
                                        </option>
                                        {regencies.map((r) => (
                                            <option
                                                key={r.regency}
                                                value={r.regency}
                                            >
                                                {r.regency} ({r.total})
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F2A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F766E]"
                                    >
                                        Eksplorasi
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </form>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                    {[
                                        {
                                            label: 'Bahari & Kepulauan',
                                            sub: 'Togean, Sombori, Banggai',
                                            href: '/destinations?search=Pulau',
                                            icon: Waves,
                                        },
                                        {
                                            label: '7 Gunung & SIMAKSI',
                                            sub: 'Nokilalaki, Fuyul Sojol, Dako',
                                            href: '/destinations?mountain=1',
                                            icon: Mountain,
                                        },
                                        {
                                            label: 'Menginap di Lokasi',
                                            sub: `${stats.onsite_lodging_count} Destinasi On-Site`,
                                            href: '/destinations?onsite=1',
                                            icon: BedDouble,
                                        },
                                        {
                                            label: 'Lihat Semua 285',
                                            sub: '13 Kabupaten / Kota',
                                            href: '/destinations',
                                            icon: Compass,
                                        },
                                    ].map((item) => (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            className="group rounded-2xl border border-white/20 bg-[#071821]/50 p-4 backdrop-blur-md transition hover:border-emerald-300/60 hover:bg-[#071821]/70"
                                        >
                                            <item.icon className="mb-2.5 h-5 w-5 text-emerald-300" />
                                            <div className="text-sm font-bold text-white group-hover:text-emerald-200">
                                                {item.label}
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-200">
                                                {item.sub}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Bar: Stat Strip & Slide Indicator Dots */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/20 bg-[#071821]/50 px-5 py-4 backdrop-blur-md sm:grid-cols-4">
                            {[
                                {
                                    label: 'Destinasi Terkurasi',
                                    value: formatNumber(
                                        stats.total_destinations,
                                    ),
                                },
                                {
                                    label: 'Wilayah Sulteng',
                                    value: `${stats.total_regencies} Kab/Kota`,
                                },
                                {
                                    label: 'Jalur Pendakian',
                                    value: `${stats.total_mountains} Gunung`,
                                },
                                {
                                    label: 'Penginapan On-Site',
                                    value: `${stats.onsite_lodging_count} Lokasi`,
                                },
                            ].map((s) => (
                                <div key={s.label}>
                                    <div className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                                        {s.value}
                                    </div>
                                    <div className="mt-0.5 text-[11px] tracking-wider text-slate-200/90 uppercase">
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs font-medium text-slate-200 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                                <span className="font-bold text-emerald-300">
                                    {currentSlide.title}
                                </span>{' '}
                                &mdash; {currentSlide.subtitle}
                            </p>

                            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-[#071821]/50 px-3 py-1.5 backdrop-blur-md">
                                {HERO_SLIDES.map((slide, idx) => (
                                    <button
                                        key={slide.src}
                                        type="button"
                                        onClick={() => setActiveSlide(idx)}
                                        aria-label={`Tampilkan foto ${idx + 1}: ${slide.title}`}
                                        className={`h-2 rounded-full transition-all ${
                                            idx === activeSlide
                                                ? 'w-6 bg-emerald-400'
                                                : 'w-2 bg-white/50 hover:bg-white'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Seasonal / Experience Filter Bar + "Dalam Sorotan" (In the Spotlight) */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                        <span className="text-[11px] font-bold tracking-[0.18em] text-[#0F766E] uppercase">
                            In The Spotlight
                        </span>
                        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0B1F2A]">
                            Destinasi Dalam Sorotan
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Kurasi tempat terbaik Sulawesi Tengah lengkap dengan
                            kuota real-time dan akses penginapan terdekat.
                        </p>
                    </div>

                    {/* Visit Greenland Seasonal / Experience Toggles */}
                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            {
                                id: 'all' as const,
                                label: 'Sepanjang Tahun',
                                icon: Sun,
                            },
                            {
                                id: 'bahari' as const,
                                label: 'Bahari & Danau',
                                icon: Waves,
                            },
                            {
                                id: 'gunung' as const,
                                label: 'Gunung & Alam',
                                icon: Mountain,
                            },
                            {
                                id: 'budaya' as const,
                                label: 'Budaya & Sejarah',
                                icon: Compass,
                            },
                        ].map((tab) => {
                            const Icon = tab.icon;
                            const active = seasonFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setSeasonFilter(tab.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                        active
                                            ? 'bg-[#0B1F2A] text-white'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0B1F2A]'
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Editorial Spotlight Grid */}
                {primarySpotlight && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Large Primary Spotlight Card */}
                        <Link
                            href={`/destinations/${primarySpotlight.slug}`}
                            className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-md lg:col-span-7"
                        >
                            <img
                                src={
                                    primarySpotlight.image_url || FALLBACK_IMAGE
                                }
                                alt={primarySpotlight.name}
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#071821] via-[#071821]/45 to-transparent" />
                            <div className="relative space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wider text-[#0B1F2A] uppercase">
                                        {primarySpotlight.category}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-slate-100 backdrop-blur">
                                        <MapPin className="h-3 w-3 text-emerald-300" />
                                        {primarySpotlight.regency}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    {primarySpotlight.name}
                                </h3>
                                <p className="line-clamp-2 max-w-xl text-sm text-slate-200">
                                    {primarySpotlight.description}
                                </p>
                                <div className="flex items-center justify-between pt-2">
                                    <span className="text-sm font-bold text-emerald-300">
                                        Tiket{' '}
                                        {formatRupiah(
                                            primarySpotlight.ticket_price,
                                        )}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0B1F2A] transition group-hover:bg-emerald-400">
                                        Cek Kuota
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </span>
                                </div>
                            </div>
                        </Link>

                        {/* Side Editorial Stack (2 cards) */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                            {secondarySpotlights.slice(0, 2).map((dest) => (
                                <Link
                                    key={dest.id}
                                    href={`/destinations/${dest.slug}`}
                                    className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row"
                                >
                                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-44">
                                        <img
                                            src={
                                                dest.image_url || FALLBACK_IMAGE
                                            }
                                            alt={dest.name}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#0F766E] uppercase">
                                                <MapPin className="h-3 w-3" />
                                                {dest.regency}
                                            </div>
                                            <h3 className="mt-1 line-clamp-1 text-base font-bold text-[#0B1F2A] group-hover:text-[#0F766E]">
                                                {dest.name}
                                            </h3>
                                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                                {dest.description}
                                            </p>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                            <span className="text-sm font-bold text-[#0B1F2A]">
                                                {formatRupiah(
                                                    dest.ticket_price,
                                                )}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                                                Jelajahi
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Remaining Featured Cards */}
                {secondarySpotlights.length > 2 && (
                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {secondarySpotlights.slice(2).map((dest) => (
                            <Link
                                key={dest.id}
                                href={`/destinations/${dest.slug}`}
                                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                                    <img
                                        src={dest.image_url || FALLBACK_IMAGE}
                                        alt={dest.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                                        <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#0B1F2A] shadow-xs">
                                            {dest.category}
                                        </span>
                                        {dest.has_onsite_lodging && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 shadow-xs">
                                                <BedDouble className="h-3 w-3" />
                                                On-Site
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        <div className="flex items-center gap-1 text-xs font-medium text-[#0284C7]">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {dest.regency}
                                        </div>
                                        <h3 className="mt-1 line-clamp-1 text-base font-bold text-[#0B1F2A] group-hover:text-[#0F766E]">
                                            {dest.name}
                                        </h3>
                                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                            {dest.description}
                                        </p>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                        <span className="font-bold text-[#0F766E]">
                                            {formatRupiah(dest.ticket_price)}
                                        </span>
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0B1F2A] transition group-hover:bg-[#0B1F2A] group-hover:text-white">
                                            Cek Kuota
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                <div className="mt-8 text-center">
                    <Link
                        href="/destinations"
                        className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-xs font-bold tracking-wider text-[#0B1F2A] uppercase transition hover:border-[#0B1F2A] hover:bg-[#0B1F2A] hover:text-white"
                    >
                        Lihat Seluruh {formatNumber(stats.total_destinations)}{' '}
                        Destinasi
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>

            {/* Regions of Sulawesi Tengah (Visit Greenland Dark Editorial Band) */}
            <section className="bg-[#0B1F2A] py-14 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <span className="text-[11px] font-bold tracking-[0.18em] text-emerald-300 uppercase">
                                Destinations by Region
                            </span>
                            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Eksplorasi 13 Wilayah Sulawesi Tengah
                            </h2>
                        </div>
                        <Link
                            href="/destinations"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase hover:text-white"
                        >
                            Peta Wilayah Lengkap
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {regencies.slice(0, 10).map((r) => (
                            <Link
                                key={r.regency}
                                href={`/destinations?regency=${encodeURIComponent(r.regency)}`}
                                className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-emerald-400/50 hover:bg-white/10"
                            >
                                <div className="flex items-center justify-between">
                                    <MapPin className="h-4 w-4 text-emerald-300" />
                                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                                        {r.total} DTW
                                    </span>
                                </div>
                                <div className="mt-3 text-sm font-bold text-white group-hover:text-emerald-200">
                                    {r.regency}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-400">
                                    Lihat destinasi &rarr;
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* 7 Mountains Special Section */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3.5">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F2A] text-emerald-300">
                                <Mountain className="h-6 w-6" />
                            </div>
                            <div>
                                <span className="text-[10px] font-bold tracking-[0.18em] text-[#0F766E] uppercase">
                                    Pendakian &amp; Konservasi
                                </span>
                                <h2 className="text-xl font-extrabold text-[#0B1F2A]">
                                    7 Destinasi Gunung &amp; Status SIMAKSI
                                </h2>
                            </div>
                        </div>
                        <Link
                            href="/destinations?mountain=1"
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-[#0B1F2A] transition hover:bg-[#0B1F2A] hover:text-white"
                        >
                            Filter Semua Gunung
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {mountains.map((m) => {
                            const statusMeta =
                                MOUNTAIN_STATUS_META[
                                    m.mountain_status ?? 'open'
                                ];

                            return (
                                <Link
                                    key={m.id}
                                    href={`/destinations/${m.slug}`}
                                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-[#0F766E] hover:bg-teal-50/30"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-slate-500">
                                            {m.regency}
                                        </span>
                                        {m.elevation_mdpl && (
                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                                {m.elevation_mdpl} mdpl
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="mt-1.5 font-bold text-[#0B1F2A]">
                                        {m.name}
                                    </h3>
                                    <div
                                        className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.className}`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotColor}`}
                                        />
                                        {statusMeta.label}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Plan Your Trip (4 Editorial Pillars) */}
            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <span className="text-[11px] font-bold tracking-[0.18em] text-[#0F766E] uppercase">
                        Plan Your Trip
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold text-[#0B1F2A]">
                        Panduan Perjalanan Praktis
                    </h2>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            icon: ShieldCheck,
                            color: 'text-[#0F766E] bg-teal-50',
                            title: 'Kuota Terkendali 100/Hari',
                            desc: 'Ketersediaan kuota dihitung real-time agar destinasi tetap lestari dan nyaman.',
                        },
                        {
                            icon: Car,
                            color: 'text-[#0284C7] bg-sky-50',
                            title: 'Rekomendasi Kendaraan',
                            desc: 'Estimasi kendaraan (MPV, 4x4, Speedboat, Trail) & biaya dari Bandara Palu.',
                        },
                        {
                            icon: BedDouble,
                            color: 'text-[#D97706] bg-amber-50',
                            title: 'Penginapan On-Site & Terdekat',
                            desc: 'Info penginapan di lokasi wisata plus 5 hotel terdekat berbasis jarak Haversine.',
                        },
                        {
                            icon: QrCode,
                            color: 'text-emerald-700 bg-emerald-50',
                            title: 'E-Ticket QR & Aturan H-3',
                            desc: 'Pembayaran digital, unduh PDF QR Code, dan fleksibilitas ubah jadwal < H-3.',
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                        >
                            <div
                                className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                            >
                                <item.icon className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#0B1F2A]">
                                {item.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Category Quick Chips */}
                <div className="mt-8 flex flex-wrap items-center gap-2">
                    <span className="mr-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Compass className="h-4 w-4 text-[#0F766E]" />
                        Kategori Wisata:
                    </span>
                    {categories.map((c) => (
                        <Link
                            key={c.category}
                            href={`/destinations?category=${encodeURIComponent(c.category)}`}
                            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#0B1F2A] hover:text-[#0B1F2A]"
                        >
                            {c.category} ({c.total})
                        </Link>
                    ))}
                </div>
            </section>
        </TadulakoLayout>
    );
}
