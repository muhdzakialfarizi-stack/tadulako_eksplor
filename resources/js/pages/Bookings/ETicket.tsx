import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Download,
    MapPin,
    Mountain,
    QrCode,
    ShieldCheck,
} from 'lucide-react';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import { formatDateId, formatRupiah } from '@/lib/formatters';
import type { Booking } from '@/types/tadulako';

interface Props {
    booking: Booking;
    qrDataUri: string;
}

export default function ETicket({ booking, qrDataUri }: Props) {
    return (
        <TadulakoLayout>
            <Head title={`E-Ticket ${booking.booking_code}`} />

            <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
                <div className="flex items-center justify-between">
                    <Link
                        href="/my-bookings"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F766E]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Tiket Saya
                    </Link>

                    {booking.payment_status === 'paid' && (
                        <a
                            href={`/bookings/${booking.booking_code}/eticket/pdf`}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#115E59]"
                        >
                            <Download className="h-4 w-4" />
                            Unduh E-Ticket PDF
                        </a>
                    )}
                </div>

                <div className="overflow-hidden rounded-3xl border-2 border-[#0F766E] bg-white shadow-lg">
                    <div className="bg-gradient-to-r from-[#0F766E] to-[#115E59] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-widest text-teal-100">
                                Tadulako Eksplor &bull; E-Ticket Resmi
                            </div>
                            <h1 className="text-xl font-extrabold mt-0.5">
                                {booking.destination?.name}
                            </h1>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
                            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                            {booking.payment_status.toUpperCase()} / {booking.booking_status.toUpperCase()}
                        </span>
                    </div>

                    <div className="p-6 sm:p-8 grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
                        <div className="md:col-span-7 space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                    <span className="text-[#64748B] block">Kode Booking</span>
                                    <span className="font-mono text-sm font-extrabold text-slate-900">
                                        {booking.booking_code}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Wilayah</span>
                                    <span className="inline-flex items-center gap-1 font-bold text-[#0284C7]">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {booking.destination?.regency}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Nama Pengunjung</span>
                                    <span className="font-bold text-slate-900">{booking.user?.name}</span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Asal Provinsi</span>
                                    <span className="font-bold text-slate-900">{booking.user?.origin_province}</span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Tanggal Kunjungan</span>
                                    <span className="font-bold text-[#0F766E]">{formatDateId(booking.visit_date)}</span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Jumlah Tiket</span>
                                    <span className="font-bold text-slate-900">{booking.quantity} Orang</span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Total Dibayar</span>
                                    <span className="font-bold text-slate-900">{formatRupiah(booking.total_amount)}</span>
                                </div>
                                <div>
                                    <span className="text-[#64748B] block">Metode Bayar</span>
                                    <span className="font-bold uppercase text-slate-800">
                                        {booking.payment_method || 'Midtrans'}
                                    </span>
                                </div>
                            </div>

                            {booking.destination?.is_mountain && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                                    <Mountain className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                                    <div>
                                        <strong>SIMAKSI Terverifikasi:</strong> Wajib lapor di Pos Pendakian. Kontak Darurat:{' '}
                                        <strong>{booking.emergency_contact || '-'}</strong>
                                    </div>
                                </div>
                            )}

                            <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-[#64748B] flex items-start gap-2">
                                <ShieldCheck className="h-4 w-4 text-[#0F766E] shrink-0 mt-0.5" />
                                <span>
                                    Tunjukkan QR Code di samping kepada petugas Mitra Pengelola di pintu masuk destinasi untuk proses Check-In.
                                </span>
                            </div>
                        </div>

                        <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                            <img
                                src={qrDataUri}
                                alt={`QR ${booking.booking_code}`}
                                className="h-48 w-48 rounded-xl bg-white p-2 shadow-xs"
                            />
                            <div className="mt-3 flex items-center gap-1.5 font-mono text-sm font-extrabold text-slate-900">
                                <QrCode className="h-4 w-4 text-[#0F766E]" />
                                {booking.booking_code}
                            </div>
                            <span className="mt-1 text-[11px] text-[#64748B]">
                                Validasi Scan Kamera Mitra
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </TadulakoLayout>
    );
}
