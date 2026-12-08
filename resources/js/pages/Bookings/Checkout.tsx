import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    CreditCard,
    Lock,
    QrCode,
    ShieldCheck,
    Smartphone,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import { formatDateId, formatRupiah } from '@/lib/formatters';
import type { Booking } from '@/types/tadulako';

interface Props {
    booking: Booking;
    snapToken: string;
    midtransConfigured: boolean;
}

declare global {
    interface Window {
        snap?: {
            pay: (
                token: string,
                callbacks: {
                    onSuccess?: () => void;
                    onPending?: () => void;
                    onError?: () => void;
                    onClose?: () => void;
                }
            ) => void;
        };
    }
}

export default function Checkout({ booking, snapToken, midtransConfigured }: Props) {
    const { midtrans } = usePage<{
        midtrans: { clientKey: string; isProduction: boolean; configured: boolean };
    }>().props;

    const [paymentMethod, setPaymentMethod] = useState<'qris' | 'bank_transfer' | 'gopay' | 'shopeepay' | 'dana'>('qris');
    const [processing, setProcessing] = useState(false);

    const handleMidtransSnap = () => {
        if (!midtransConfigured || snapToken.startsWith('LOCAL-SNAP-')) {
            handleSimulatePayment();
            return;
        }

        setProcessing(true);
        const scriptId = 'midtrans-snap-script';
        const existing = document.getElementById(scriptId);

        const triggerPay = () => {
            if (!window.snap) {
                toast.error('Midtrans Snap tidak dapat dimuat. Gunakan Simulasi Pembayaran Lokal.');
                setProcessing(false);
                return;
            }
            window.snap.pay(snapToken, {
                onSuccess: () => {
                    toast.success('Pembayaran Midtrans berhasil! Mengalihkan ke E-Ticket...');
                    router.visit(`/bookings/${booking.booking_code}/eticket`);
                },
                onPending: () => {
                    toast.info('Pembayaran menunggu penyelesaian.');
                    setProcessing(false);
                },
                onError: () => {
                    toast.error('Terjadi kesalahan pada pembayaran Midtrans.');
                    setProcessing(false);
                },
                onClose: () => {
                    setProcessing(false);
                },
            });
        };

        if (existing && window.snap) {
            triggerPay();
            return;
        }

        const script = document.createElement('script');
        script.id = scriptId;
        script.src = midtrans.isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
        script.setAttribute('data-client-key', midtrans.clientKey);
        script.onload = triggerPay;
        script.onerror = () => {
            toast.error('Gagal memuat Midtrans Snap. Gunakan mode simulasi lokal.');
            setProcessing(false);
        };
        document.body.appendChild(script);
    };

    const handleSimulatePayment = () => {
        setProcessing(true);
        toast.loading('Menghubungkan ke Midtrans Sandbox...', { id: 'pay-loading' });
        router.post(
            `/bookings/${booking.booking_code}/simulate-payment`,
            { payment_method: paymentMethod },
            {
                onFinish: () => {
                    toast.dismiss('pay-loading');
                    setProcessing(false);
                },
            }
        );
    };

    const methods: { id: typeof paymentMethod; label: string; desc: string; icon: typeof QrCode }[] = [
        { id: 'qris', label: 'QRIS (Instan)', desc: 'Scan QR dari semua e-wallet & mobile banking', icon: QrCode },
        { id: 'bank_transfer', label: 'Virtual Account (BCA / BNI / BRI / Mandiri)', desc: 'Nomor VA otomatis terverifikasi', icon: CreditCard },
        { id: 'gopay', label: 'GoPay', desc: 'Pembayaran instan via aplikasi Gojek', icon: Smartphone },
        { id: 'shopeepay', label: 'ShopeePay', desc: 'Pembayaran dompet digital ShopeePay', icon: Wallet },
        { id: 'dana', label: 'DANA', desc: 'Pembayaran dompet digital DANA', icon: Wallet },
    ];

    return (
        <TadulakoLayout>
            <Head title={`Checkout ${booking.booking_code}`} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
                <Link
                    href="/my-bookings"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F766E]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Lihat Daftar Tiket Saya
                </Link>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                                    Midtrans Snap Sandbox
                                </span>
                                <h1 className="text-xl font-extrabold text-slate-900">
                                    Pilih Metode Pembayaran
                                </h1>
                            </div>
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                                PENDING
                            </span>
                        </div>

                        <div className="space-y-2.5">
                            {methods.map((m) => (
                                <label
                                    key={m.id}
                                    className={`flex items-center justify-between rounded-2xl border p-4 cursor-pointer transition ${
                                        paymentMethod === m.id
                                            ? 'border-[#0F766E] bg-teal-50/50'
                                            : 'border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            checked={paymentMethod === m.id}
                                            onChange={() => setPaymentMethod(m.id)}
                                            className="h-4 w-4 text-[#0F766E]"
                                        />
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#0F766E]">
                                            <m.icon className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-slate-900">{m.label}</div>
                                            <div className="text-xs text-[#64748B]">{m.desc}</div>
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-900 space-y-1">
                            <div className="font-bold flex items-center gap-1.5">
                                <ShieldCheck className="h-4 w-4 text-[#0284C7]" />
                                {midtransConfigured
                                    ? 'Midtrans Sandbox API Aktif + Simulasi Callback Lokal Tersedia'
                                    : 'Mode Simulasi Sandbox Lokal Aktif (Tanpa Ngrok)'}
                            </div>
                            <p className="text-sky-800/90">
                                Klik tombol di bawah untuk memverifikasi pembayaran dan langsung menerbitkan E-Ticket QR Code serta mencatat komisi platform 5%.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            {midtransConfigured && !snapToken.startsWith('LOCAL-SNAP-') && (
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={handleMidtransSnap}
                                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-5 py-3.5 text-sm font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                                >
                                    <Lock className="h-4 w-4" />
                                    Bayar via Midtrans Snap
                                </button>
                            )}

                            <button
                                type="button"
                                disabled={processing}
                                onClick={handleSimulatePayment}
                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#115E59] disabled:opacity-50"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                {processing ? 'Memverifikasi Pembayaran...' : 'Bayar & Verifikasi (Simulasi Sandbox)'}
                            </button>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit">
                        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                            Ringkasan Pemesanan
                        </h2>

                        <div className="space-y-2.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Kode Booking</span>
                                <span className="font-mono font-bold text-slate-900">{booking.booking_code}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Destinasi</span>
                                <span className="font-bold text-slate-900 text-right max-w-[190px]">
                                    {booking.destination?.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Wilayah</span>
                                <span className="font-medium text-slate-800">{booking.destination?.regency}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Tanggal Kunjungan</span>
                                <span className="font-bold text-[#0F766E]">{formatDateId(booking.visit_date)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Jumlah Tiket</span>
                                <span className="font-bold text-slate-900">{booking.quantity} Orang</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#64748B]">Harga Satuan</span>
                                <span className="font-medium text-slate-800">{formatRupiah(booking.unit_price)}</span>
                            </div>
                        </div>

                        <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-900">Total Tagihan</span>
                            <span className="text-xl font-extrabold text-[#0F766E]">
                                {formatRupiah(booking.total_amount)}
                            </span>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-[#64748B]">
                            Termasuk alokasi pendapatan Mitra 95% ({formatRupiah(booking.partner_net_amount)}) dan komisi platform 5% ({formatRupiah(booking.platform_commission)}).
                        </div>
                    </div>
                </div>
            </div>
        </TadulakoLayout>
    );
}
