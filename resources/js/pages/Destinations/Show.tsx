import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    BedDouble,
    Calendar,
    Car,
    CheckCircle2,
    Clock,
    Compass,
    ExternalLink,
    Hotel,
    MapPin,
    Mountain,
    Phone,
    ShieldAlert,
    Star,
    Ticket,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import InteractiveMap from '@/components/Tadulako/InteractiveMap';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import {
    formatRupiah,
    MOUNTAIN_STATUS_META,
    VEHICLE_LABELS,
} from '@/lib/formatters';
import type { Auth } from '@/types';
import type {
    Accommodation,
    Destination,
    VehicleRecommendation,
} from '@/types/tadulako';

interface Props {
    destination: Destination;
    vehicles: VehicleRecommendation[];
    nearbyAccommodations: Accommodation[];
    initialDate: string;
    initialRemainingQuota: number;
}

export default function DestinationShow({
    destination,
    vehicles,
    nearbyAccommodations,
    initialDate,
    initialRemainingQuota,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const user = auth?.user;

    const [visitDate, setVisitDate] = useState(initialDate);
    const [remainingQuota, setRemainingQuota] = useState(initialRemainingQuota);
    const [checkingQuota, setCheckingQuota] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [simaksiAgreed, setSimaksiAgreed] = useState(false);
    const [emergencyContact, setEmergencyContact] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [accommodations, setAccommodations] = useState<Accommodation[]>(nearbyAccommodations);

    const handleDateChange = async (newDate: string) => {
        setVisitDate(newDate);
        if (!newDate) return;

        setCheckingQuota(true);
        try {
            const res = await fetch(
                `/api/destinations/${destination.id}/quota?visit_date=${encodeURIComponent(newDate)}`
            );
            const data = await res.json();
            setRemainingQuota(data.remaining_quota);
            if (data.remaining_quota === 0) {
                toast.error(`Kuota penuh pada ${newDate}. Silakan pilih tanggal lain.`);
            } else if (data.remaining_quota <= 15) {
                toast.warning(`Hampir penuh! Tersisa ${data.remaining_quota}/${data.daily_quota} kuota pada ${newDate}.`);
            } else {
                toast.success(`Kuota tersedia: sisa ${data.remaining_quota}/${data.daily_quota} tiket.`);
            }
        } catch {
            toast.error('Gagal mengecek ketersediaan kuota.');
        } finally {
            setCheckingQuota(false);
        }
    };

    const handleAccommodationClick = async (acc: Accommodation) => {
        try {
            const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
            const res = await fetch(`/api/accommodations/${acc.id}/click`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                },
            });
            if (res.ok) {
                const data = await res.json();
                setAccommodations((prev) =>
                    prev.map((item) =>
                        item.id === acc.id ? { ...item, click_count: data.click_count } : item
                    )
                );
            }
        } catch {
            // non-blocking analytics click
        }
        toast.info(`Info kontak ${acc.name}: ${acc.contact_phone || 'Tersedia di lokasi'} (${acc.distance_km?.toFixed(1)} km)`);
    };

    const isMountainClosed =
        destination.is_mountain && destination.mountain_status === 'closed';
    const isQuotaFull = remainingQuota < 1 || quantity > remainingQuota;

    const handleBook = (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.info('Silakan masuk terlebih dahulu untuk memesan tiket.');
            router.visit('/login');
            return;
        }

        if (isMountainClosed) {
            toast.error('Jalur pendakian sedang tutup sementara.');
            return;
        }

        if (destination.is_mountain && destination.requires_simaksi && !simaksiAgreed) {
            toast.error('Wajib menyetujui persyaratan SIMAKSI sebelum melanjutkan.');
            return;
        }

        if (isQuotaFull) {
            toast.error('Jumlah tiket melebihi sisa kuota harian.');
            return;
        }

        setSubmitting(true);
        router.post(
            '/bookings',
            {
                destination_id: destination.id,
                visit_date: visitDate,
                quantity,
                simaksi_agreed: simaksiAgreed,
                emergency_contact: emergencyContact || null,
            },
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const mountainMeta = destination.is_mountain
        ? MOUNTAIN_STATUS_META[destination.mountain_status ?? 'open']
        : null;

    const quotaBadge =
        remainingQuota === 0
            ? {
                  text: 'Kuota Penuh pada Tanggal Ini',
                  cls: 'bg-red-50 text-[#DC2626] border-red-200',
              }
            : remainingQuota <= 15
              ? {
                    text: `Hampir Penuh — Sisa ${remainingQuota}/${destination.daily_quota} Kuota`,
                    cls: 'bg-amber-50 text-[#D97706] border-amber-200',
                }
              : {
                    text: `Tersedia — Sisa ${remainingQuota}/${destination.daily_quota} Kuota`,
                    cls: 'bg-emerald-50 text-[#0F766E] border-emerald-200',
                };

    return (
        <TadulakoLayout>
            <Head title={destination.name} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Link
                    href="/destinations"
                    className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F766E]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Katalog 285 Destinasi
                </Link>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                    {/* Left Column (65% -> 8 cols) */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Hero Image & Header */}
                        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                            <div className="relative h-72 sm:h-96 w-full bg-slate-100">
                                <img
                                    src={destination.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'}
                                    alt={destination.name}
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-900 shadow-sm">
                                        {destination.category}
                                    </span>
                                    {destination.has_onsite_lodging && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D97706] px-3 py-1 text-xs font-bold text-white shadow-sm">
                                            <BedDouble className="h-3.5 w-3.5" />
                                            Tersedia Penginapan di Lokasi (On-Site)
                                        </span>
                                    )}
                                    {mountainMeta && (
                                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-sm ${mountainMeta.className}`}>
                                            <Mountain className="h-3.5 w-3.5" />
                                            {mountainMeta.label}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 sm:p-8 space-y-4">
                                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                                    <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7]">
                                        <MapPin className="h-4 w-4" />
                                        {destination.regency}, Sulawesi Tengah
                                    </span>
                                    <span>&bull;</span>
                                    <span>Jarak dari Bandara Palu: <strong>{destination.distance_from_palu_km} km</strong></span>
                                    {destination.elevation_mdpl && (
                                        <>
                                            <span>&bull;</span>
                                            <span>Ketinggian: <strong>{destination.elevation_mdpl} mdpl</strong></span>
                                        </>
                                    )}
                                </div>

                                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                                    {destination.name}
                                </h1>

                                <p className="text-sm leading-relaxed text-slate-600">
                                    {destination.description}
                                </p>

                                <div className="text-xs text-slate-500">
                                    <strong>Alamat / Kawasan:</strong> {destination.address_detail}
                                </div>

                                {destination.facilities && destination.facilities.length > 0 && (
                                    <div className="pt-2">
                                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                            Fasilitas Destinasi
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {destination.facilities.map((fac) => (
                                                <span
                                                    key={fac}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
                                                    {fac}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Panel Rekomendasi Kendaraan Otomatis */}
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                                        <Car className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Rekomendasi Kendaraan Otomatis
                                        </h2>
                                        <p className="text-xs text-[#64748B]">
                                            Panduan transportasi dari titik transit utama Sulawesi Tengah (informasi non-booking).
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                    Info Akses
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {vehicles.map((v) => (
                                    <div
                                        key={v.id}
                                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="rounded-lg bg-[#0284C7] px-2.5 py-1 text-xs font-bold text-white">
                                                {VEHICLE_LABELS[v.vehicle_type] || v.vehicle_type}
                                            </span>
                                            <span className="text-xs font-bold text-[#0F766E]">
                                                Est. {formatRupiah(v.estimated_cost_rp)}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-700 space-y-1">
                                            <div className="flex items-center gap-1.5">
                                                <Compass className="h-3.5 w-3.5 text-slate-400" />
                                                <span>Dari: <strong>{v.transit_hub}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                <span>
                                                    ~{v.estimated_distance_km} km ({v.estimated_duration})
                                                </span>
                                            </div>
                                        </div>
                                        {v.road_condition_note && (
                                            <p className="text-[11px] text-[#64748B] leading-relaxed border-t border-slate-200 pt-2">
                                                {v.road_condition_note}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Panel Penginapan On-Site (Jika Tersedia) */}
                        {destination.has_onsite_lodging && destination.onsite_lodging_info && (
                            <div className="rounded-3xl border-2 border-amber-300 bg-amber-50/60 p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D97706] text-white">
                                            <BedDouble className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                                                Tersedia Penginapan di Lokasi (On-Site)
                                            </span>
                                            <h2 className="text-lg font-bold text-slate-900">
                                                {destination.onsite_lodging_info.name}
                                            </h2>
                                        </div>
                                    </div>
                                    <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#D97706] border border-amber-200">
                                        {destination.onsite_lodging_info.price_range}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
                                    <div>
                                        <div className="font-bold text-slate-700 mb-1.5">Tipe Akomodasi / Tenda:</div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {destination.onsite_lodging_info.types?.map((t) => (
                                                <span key={t} className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-700 border border-amber-200">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-700 mb-1.5">Fasilitas &amp; Kontak Pengelola:</div>
                                        <p className="text-slate-600 mb-1">
                                            {destination.onsite_lodging_info.facilities?.join(' • ')}
                                        </p>
                                        <div className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                                            <Phone className="h-3.5 w-3.5 text-[#D97706]" />
                                            {destination.onsite_lodging_info.contact}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Panel Penginapan Terdekat (Haversine) + Peta Mini Leaflet */}
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                                        <Hotel className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Penginapan &amp; Hotel Terdekat (Haversine)
                                        </h2>
                                        <p className="text-xs text-[#64748B]">
                                            5 rekomendasi akomodasi terdekat dari titik koordinat destinasi (informasi non-booking).
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {accommodations.map((acc) => (
                                    <div
                                        key={acc.id}
                                        className="rounded-2xl border border-slate-200 p-4 hover:border-[#0284C7] transition flex flex-col justify-between gap-2"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0284C7]">
                                                    {acc.type}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                                                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                                    {acc.rating}
                                                </span>
                                            </div>
                                            <h3 className="mt-1.5 font-bold text-slate-900 text-sm">
                                                {acc.name}
                                            </h3>
                                            <p className="text-[11px] text-[#64748B]">
                                                {acc.regency} &bull; Jarak{' '}
                                                <strong className="text-slate-800">
                                                    {acc.distance_km?.toFixed(1)} km
                                                </strong>
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                                            <span className="text-xs font-bold text-[#0F766E]">
                                                {formatRupiah(acc.price_per_night_min)} – {formatRupiah(acc.price_per_night_max)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleAccommodationClick(acc)}
                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-[#0284C7] hover:text-white transition"
                                            >
                                                Lihat Kontak
                                                <ExternalLink className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <div className="text-xs font-bold text-slate-700 mb-2">
                                    Peta Lokasi Destinasi &amp; Penginapan Terdekat
                                </div>
                                <InteractiveMap
                                    markers={[destination]}
                                    accommodations={accommodations}
                                    center={[destination.latitude, destination.longitude]}
                                    zoom={11}
                                    heightClass="h-[320px]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Column (35% -> 4 cols Sticky Booking Card) */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <form
                            onSubmit={handleBook}
                            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md space-y-5"
                        >
                            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <span className="text-xs text-[#64748B] block">Harga Tiket Masuk</span>
                                    <span className="text-2xl font-extrabold text-[#0F766E]">
                                        {formatRupiah(destination.ticket_price)}
                                    </span>
                                    <span className="text-xs text-[#64748B]"> / orang</span>
                                </div>
                                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                    Kuota {destination.daily_quota}/hari
                                </span>
                            </div>

                            {/* Real-time Availability Badge */}
                            <div className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between ${quotaBadge.cls}`}>
                                <span>{checkingQuota ? 'Memeriksa kuota...' : quotaBadge.text}</span>
                            </div>

                            {/* Tanggal Kunjungan */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                    <Calendar className="h-4 w-4 text-[#0F766E]" />
                                    Tanggal Kunjungan
                                </label>
                                <input
                                    type="date"
                                    min={initialDate}
                                    value={visitDate}
                                    onChange={(e) => handleDateChange(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-[#0F766E] focus:bg-white focus:outline-none"
                                />
                            </div>

                            {/* Jumlah Tiket */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                    <Users className="h-4 w-4 text-[#0F766E]" />
                                    Jumlah Pengunjung (Tiket)
                                </label>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="h-10 w-10 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        min={1}
                                        max={Math.max(1, Math.min(20, remainingQuota))}
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-center text-sm font-bold"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuantity((q) => Math.min(20, Math.max(1, remainingQuota), q + 1))
                                        }
                                        className="h-10 w-10 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Khusus Gunung: SIMAKSI & Status Jalur */}
                            {destination.is_mountain && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
                                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                                        <ShieldAlert className="h-4 w-4 text-[#D97706]" />
                                        Persyaratan Khusus Pendakian (SIMAKSI)
                                    </div>

                                    {isMountainClosed ? (
                                        <div className="rounded-xl bg-red-100 p-3 text-xs font-semibold text-[#DC2626] flex items-start gap-2">
                                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                            <span>
                                                Booking dikunci karena jalur pendakian {destination.name} berstatus TUTUP SEMENTARA.
                                            </span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-1">
                                                <label className="text-[11px] font-semibold text-slate-700">
                                                    Kontak Darurat Pendaki (Wajib)
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={emergencyContact}
                                                    onChange={(e) => setEmergencyContact(e.target.value)}
                                                    placeholder="Contoh: 0812-xxxx-xxxx (Ibu/Saudara)"
                                                    className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs focus:border-[#0F766E] focus:outline-none"
                                                />
                                            </div>
                                            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={simaksiAgreed}
                                                    onChange={(e) => setSimaksiAgreed(e.target.checked)}
                                                    className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#0F766E] focus:ring-[#0F766E]"
                                                />
                                                <span>
                                                    Saya menyetujui aturan <strong>SIMAKSI</strong> kawasan konservasi, wajib lapor pos pendakian, dan membawa logistik standar keselamatan.
                                                </span>
                                            </label>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Ringkasan Biaya */}
                            <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-xs">
                                <div className="flex justify-between text-slate-600">
                                    <span>
                                        Tiket Masuk ({quantity} &times; {formatRupiah(destination.ticket_price)})
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        {formatRupiah(destination.ticket_price * quantity)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                                    <span>Total Pembayaran</span>
                                    <span className="text-[#0F766E]">
                                        {formatRupiah(destination.ticket_price * quantity)}
                                    </span>
                                </div>
                                <p className="text-[11px] text-[#64748B]">
                                    Pembayaran hanya untuk tiket masuk wisata. Pembatalan/reschedule berlaku sebelum H-3.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || isMountainClosed || isQuotaFull}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                                <Ticket className="h-4 w-4" />
                                {submitting
                                    ? 'Membuat Pesanan...'
                                    : isMountainClosed
                                      ? 'Jalur Sedang Tutup'
                                      : isQuotaFull
                                        ? 'Kuota Tidak Tersedia'
                                        : 'Pesan Tiket Sekarang'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </TadulakoLayout>
    );
}
