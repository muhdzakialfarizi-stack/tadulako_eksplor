import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, BedDouble, Mountain, Save } from 'lucide-react';
import { useState } from 'react';
import ConfirmModal from '@/components/Tadulako/ConfirmModal';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import type { Destination } from '@/types/tadulako';

interface Props {
    destinations: Destination[];
}

export default function ManageDestination({ destinations }: Props) {
    const [selected, setSelected] = useState<Destination | null>(destinations[0] ?? null);
    const [ticketPrice, setTicketPrice] = useState(selected?.ticket_price ?? 15000);
    const [dailyQuota, setDailyQuota] = useState(selected?.daily_quota ?? 100);
    const [isActive, setIsActive] = useState(selected?.is_active ?? true);
    const [mountainStatus, setMountainStatus] = useState<'open' | 'caution' | 'closed'>(
        selected?.mountain_status ?? 'open'
    );
    const [hasOnsite, setHasOnsite] = useState(selected?.has_onsite_lodging ?? false);
    const [onsiteName, setOnsiteName] = useState(selected?.onsite_lodging_info?.name ?? '');
    const [onsitePrice, setOnsitePrice] = useState(selected?.onsite_lodging_info?.price_range ?? '');
    const [onsiteContact, setOnsiteContact] = useState(selected?.onsite_lodging_info?.contact ?? '');
    const [onsiteTypes, setOnsiteTypes] = useState(
        selected?.onsite_lodging_info?.types?.join(', ') ?? ''
    );

    const [confirmCloseModal, setConfirmCloseModal] = useState(false);
    const [saving, setSaving] = useState(false);

    const selectDest = (d: Destination) => {
        setSelected(d);
        setTicketPrice(d.ticket_price);
        setDailyQuota(d.daily_quota);
        setIsActive(d.is_active);
        setMountainStatus(d.mountain_status ?? 'open');
        setHasOnsite(d.has_onsite_lodging);
        setOnsiteName(d.onsite_lodging_info?.name ?? '');
        setOnsitePrice(d.onsite_lodging_info?.price_range ?? '');
        setOnsiteContact(d.onsite_lodging_info?.contact ?? '');
        setOnsiteTypes(d.onsite_lodging_info?.types?.join(', ') ?? '');
    };

    const executeSave = () => {
        if (!selected) return;
        setSaving(true);
        router.patch(
            `/partner/destinations/${selected.id}`,
            {
                ticket_price: ticketPrice,
                daily_quota: dailyQuota,
                is_active: isActive,
                mountain_status: selected.is_mountain ? mountainStatus : null,
                has_onsite_lodging: hasOnsite,
                onsite_name: onsiteName,
                onsite_price_range: onsitePrice,
                onsite_contact: onsiteContact,
                onsite_types: onsiteTypes,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSaving(false);
                    setConfirmCloseModal(false);
                },
            }
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selected?.is_mountain && mountainStatus === 'closed' && selected.mountain_status !== 'closed') {
            setConfirmCloseModal(true);
            return;
        }
        executeSave();
    };

    return (
        <TadulakoLayout>
            <Head title="Kelola Destinasi Mitra" />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Link
                            href="/partner/dashboard"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F766E] mb-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke Dashboard Mitra
                        </Link>
                        <h1 className="text-2xl font-extrabold text-slate-900">
                            Kelola Kuota, Harga, Jalur Gunung &amp; Penginapan On-Site
                        </h1>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Destination List */}
                    <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2 max-h-[600px] overflow-y-auto">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2 pb-1">
                            Destinasi Anda ({destinations.length})
                        </div>
                        {destinations.map((d) => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => selectDest(d)}
                                className={`w-full text-left rounded-xl p-3 transition border ${
                                    selected?.id === d.id
                                        ? 'border-[#0F766E] bg-teal-50/70'
                                        : 'border-transparent hover:bg-slate-50'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-xs text-slate-900 truncate">{d.name}</span>
                                    {d.is_mountain && <Mountain className="h-3.5 w-3.5 text-[#D97706] shrink-0" />}
                                </div>
                                <div className="mt-0.5 text-[11px] text-[#64748B]">
                                    {d.regency} &bull; Kuota {d.daily_quota}/hari
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Edit Form */}
                    {selected && (
                        <form
                            onSubmit={handleSubmit}
                            className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
                        >
                            <div className="border-b border-slate-100 pb-3">
                                <span className="text-xs font-semibold text-[#0284C7]">{selected.regency}</span>
                                <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Harga Tiket Masuk (Rp)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        step={1000}
                                        value={ticketPrice}
                                        onChange={(e) => setTicketPrice(Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Kuota Pengunjung Harian</label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={1000}
                                        value={dailyQuota}
                                        onChange={(e) => setDailyQuota(Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(e) => setIsActive(e.target.checked)}
                                    className="h-4 w-4 rounded text-[#0F766E]"
                                />
                                <label htmlFor="is_active" className="text-xs font-semibold text-slate-800">
                                    Destinasi Aktif Menerima Pemesanan Tiket
                                </label>
                            </div>

                            {selected.is_mountain && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-bold text-amber-900">
                                        <Mountain className="h-4 w-4 text-[#D97706]" />
                                        Status Jalur Pendakian &amp; SIMAKSI
                                    </label>
                                    <select
                                        value={mountainStatus}
                                        onChange={(e) =>
                                            setMountainStatus(e.target.value as 'open' | 'caution' | 'closed')
                                        }
                                        className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold"
                                    >
                                        <option value="open">Buka (Normal — Wajib SIMAKSI)</option>
                                        <option value="caution">Waspada (Cuaca/Aktivitas — Wajib SIMAKSI)</option>
                                        <option value="closed">Tutup Sementara (Kunci Semua Booking)</option>
                                    </select>
                                </div>
                            )}

                            {/* On-Site Lodging */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={hasOnsite}
                                        onChange={(e) => setHasOnsite(e.target.checked)}
                                        className="h-4 w-4 rounded text-[#D97706]"
                                    />
                                    <BedDouble className="h-4 w-4 text-[#D97706]" />
                                    Tersedia Penginapan di Lokasi (On-Site Lodging)
                                </label>

                                {hasOnsite && (
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className="text-[11px] font-semibold text-slate-600">
                                                Nama Penginapan On-Site
                                            </label>
                                            <input
                                                type="text"
                                                value={onsiteName}
                                                onChange={(e) => setOnsiteName(e.target.value)}
                                                placeholder="Contoh: Cottage Tepi Danau"
                                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-semibold text-slate-600">
                                                Rentang Harga Sewa
                                            </label>
                                            <input
                                                type="text"
                                                value={onsitePrice}
                                                onChange={(e) => setOnsitePrice(e.target.value)}
                                                placeholder="Rp 150.000 – Rp 400.000 / malam"
                                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-semibold text-slate-600">
                                                Tipe Kamar / Tenda (pisahkan koma)
                                            </label>
                                            <input
                                                type="text"
                                                value={onsiteTypes}
                                                onChange={(e) => setOnsiteTypes(e.target.value)}
                                                placeholder="Homestay, Glamping, Camping Ground"
                                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[11px] font-semibold text-slate-600">
                                                Kontak Pengelola
                                            </label>
                                            <input
                                                type="text"
                                                value={onsiteContact}
                                                onChange={(e) => setOnsiteContact(e.target.value)}
                                                placeholder="+62 812-xxxx-xxxx"
                                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4" />
                                    {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <ConfirmModal
                open={confirmCloseModal}
                onOpenChange={setConfirmCloseModal}
                title="Konfirmasi Penutupan Jalur Gunung"
                description={`Menutup jalur ${selected?.name} akan otomatis mengunci seluruh pemesanan tiket baru untuk gunung ini. Lanjutkan?`}
                confirmLabel="Ya, Tutup Jalur"
                variant="danger"
                loading={saving}
                onConfirm={executeSave}
            />
        </TadulakoLayout>
    );
}
