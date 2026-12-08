import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    CreditCard,
    Download,
    MapPin,
    QrCode,
    Ticket,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import ConfirmModal from '@/components/Tadulako/ConfirmModal';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import { formatDateId, formatRupiah } from '@/lib/formatters';
import type { Booking } from '@/types/tadulako';

interface Props {
    bookings: Booking[];
}

const CANCEL_REASONS = [
    'Perubahan jadwal cuti atau pekerjaan mendadak',
    'Kondisi cuaca / perkiraan hujan di lokasi tujuan',
    'Kendala transportasi menuju Sulawesi Tengah',
    'Anggota rombongan sakit sebelum keberangkatan',
    'Mengganti tujuan destinasi lain di sekitar Palu',
];

export default function MyBookings({ bookings }: Props) {
    const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
    const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);

    const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
    const [newDate, setNewDate] = useState('');
    const [processing, setProcessing] = useState(false);

    const submitCancel = () => {
        if (!cancelTarget) return;
        setProcessing(true);
        router.post(
            `/bookings/${cancelTarget.booking_code}/cancel`,
            { cancel_reason: cancelReason },
            {
                onFinish: () => {
                    setProcessing(false);
                    setCancelTarget(null);
                },
            }
        );
    };

    const submitReschedule = () => {
        if (!rescheduleTarget || !newDate) return;
        setProcessing(true);
        router.post(
            `/bookings/${rescheduleTarget.booking_code}/reschedule`,
            { new_visit_date: newDate },
            {
                onFinish: () => {
                    setProcessing(false);
                    setRescheduleTarget(null);
                },
            }
        );
    };

    const statusBadge = (booking: Booking) => {
        if (booking.booking_status === 'cancelled') {
            return 'bg-red-100 text-[#DC2626]';
        }
        if (booking.booking_status === 'checked_in') {
            return 'bg-emerald-100 text-emerald-800';
        }
        if (booking.payment_status === 'paid') {
            return 'bg-teal-100 text-[#0F766E]';
        }
        return 'bg-amber-100 text-amber-800';
    };

    return (
        <TadulakoLayout>
            <Head title="Tiket Saya — Tadulako Eksplor" />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">Tiket &amp; Riwayat Pemesanan</h1>
                        <p className="text-sm text-[#64748B]">
                            Pembatalan &amp; Ubah Jadwal (Reschedule) hanya dapat dilakukan maksimal sebelum <strong>H-3 (72 jam)</strong> sebelum kunjungan.
                        </p>
                    </div>
                    <Link
                        href="/destinations"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#115E59]"
                    >
                        <Ticket className="h-4 w-4" />
                        Pesan Tiket Baru
                    </Link>
                </div>

                {bookings.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
                        <Ticket className="mx-auto h-10 w-10 text-slate-300" />
                        <h2 className="font-bold text-slate-900">Belum ada tiket yang dipesan</h2>
                        <p className="text-sm text-[#64748B]">
                            Jelajahi 285 destinasi Sulawesi Tengah dan pesan tiket masuk Anda sekarang.
                        </p>
                        <Link
                            href="/destinations"
                            className="inline-block rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-semibold text-white"
                        >
                            Eksplorasi Destinasi
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((b) => (
                            <div
                                key={b.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
                                                {b.booking_code}
                                            </span>
                                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadge(b)}`}>
                                                {b.payment_status} &bull; {b.booking_status}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900">
                                            {b.destination?.name}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                                            <span className="inline-flex items-center gap-1 text-[#0284C7] font-medium">
                                                <MapPin className="h-3.5 w-3.5" />
                                                {b.destination?.regency}
                                            </span>
                                            <span>&bull;</span>
                                            <span>Kunjungan: <strong className="text-slate-900">{formatDateId(b.visit_date)}</strong></span>
                                            <span>&bull;</span>
                                            <span><strong>{b.quantity}</strong> Tiket</span>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <span className="text-[11px] text-[#64748B] block">Total Bayar</span>
                                        <span className="text-lg font-extrabold text-[#0F766E]">
                                            {formatRupiah(b.total_amount)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {b.payment_status === 'pending' && b.booking_status !== 'cancelled' && (
                                            <Link
                                                href={`/bookings/${b.booking_code}/checkout`}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                            >
                                                <CreditCard className="h-3.5 w-3.5" />
                                                Lanjutkan Pembayaran
                                            </Link>
                                        )}

                                        {b.payment_status === 'paid' && b.booking_status !== 'cancelled' && (
                                            <>
                                                <Link
                                                    href={`/bookings/${b.booking_code}/eticket`}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
                                                >
                                                    <QrCode className="h-3.5 w-3.5" />
                                                    Lihat E-Ticket QR
                                                </Link>
                                                <a
                                                    href={`/bookings/${b.booking_code}/eticket/pdf`}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    Unduh PDF
                                                </a>
                                            </>
                                        )}
                                    </div>

                                    {/* H-3 Cancel / Reschedule Actions */}
                                    {b.booking_status !== 'cancelled' && b.booking_status !== 'checked_in' && (
                                        <div className="flex flex-wrap items-center gap-2">
                                            {b.can_modify ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setRescheduleTarget(b);
                                                            setNewDate(b.visit_date);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
                                                    >
                                                        <CalendarClock className="h-3.5 w-3.5" />
                                                        Ubah Jadwal (H-3)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setCancelTarget(b)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-100"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5" />
                                                        Batalkan Tiket
                                                    </button>
                                                </>
                                            ) : (
                                                <span
                                                    title={b.modify_disabled_reason || ''}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-medium text-slate-500 cursor-not-allowed"
                                                >
                                                    Batas H-3 Lewat — Cancel/Reschedule Terkunci
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal Konfirmasi Pembatalan H-3 */}
            <ConfirmModal
                open={Boolean(cancelTarget)}
                onOpenChange={(open) => !open && setCancelTarget(null)}
                title="Konfirmasi Pembatalan Tiket"
                description={`Anda akan membatalkan tiket ${cancelTarget?.booking_code} (${cancelTarget?.destination?.name}). Kuota akan dikembalikan dan log tercatat untuk analitik.`}
                confirmLabel="Ya, Batalkan Tiket"
                variant="danger"
                loading={processing}
                onConfirm={submitCancel}
            >
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Alasan Pembatalan</label>
                    <select
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                        {CANCEL_REASONS.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>
            </ConfirmModal>

            {/* Modal Konfirmasi Reschedule H-3 */}
            <ConfirmModal
                open={Boolean(rescheduleTarget)}
                onOpenChange={(open) => !open && setRescheduleTarget(null)}
                title="Ubah Jadwal Kunjungan (Reschedule)"
                description={`Pilih tanggal kunjungan baru untuk ${rescheduleTarget?.booking_code}. Sistem akan memvalidasi sisa kuota pada tanggal baru.`}
                confirmLabel="Simpan Jadwal Baru"
                variant="primary"
                loading={processing}
                onConfirm={submitReschedule}
            >
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Tanggal Kunjungan Baru</label>
                    <input
                        type="date"
                        min={new Date().toISOString().slice(0, 10)}
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                    />
                </div>
            </ConfirmModal>
        </TadulakoLayout>
    );
}
