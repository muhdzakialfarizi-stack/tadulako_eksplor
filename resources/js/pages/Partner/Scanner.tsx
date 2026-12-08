import { Head, Link } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import {
    ArrowLeft,
    Camera,
    CameraOff,
    CheckCircle2,
    QrCode,
    Search,
    XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import type { Booking } from '@/types/tadulako';

interface Props {
    todayBookings: Booking[];
}

interface ScanResult {
    ok: boolean;
    reason: string;
    message: string;
    booking?: Booking;
}

export default function PartnerScanner({ todayBookings: initialBookings }: Props) {
    const [bookings, setBookings] = useState<Booking[]>(initialBookings);
    const [manualCode, setManualCode] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [cameraActive, setCameraActive] = useState(false);

    const scannerRef = useRef<Html5Qrcode | null>(null);

    const stopCamera = async () => {
        if (scannerRef.current) {
            try {
                await scannerRef.current.stop();
                scannerRef.current.clear();
            } catch {
                // ignore stop errors
            }
            scannerRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        return () => {
            void stopCamera();
        };
    }, []);

    const verifyCode = async (code: string) => {
        const clean = code.trim().toUpperCase();
        if (!clean || verifying) return;

        setVerifying(true);
        try {
            const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
            const res = await fetch('/partner/scanner/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                },
                body: JSON.stringify({ booking_code: clean }),
            });
            const data: ScanResult = await res.json();
            setScanResult(data);

            if (data.ok) {
                toast.success(data.message);
                if (data.booking) {
                    setBookings((prev) =>
                        prev.map((b) => (b.id === data.booking!.id ? data.booking! : b))
                    );
                }
            } else {
                toast.error(data.message);
            }
        } catch {
            toast.error('Gagal menghubungi server validasi QR.');
        } finally {
            setVerifying(false);
        }
    };

    const startCamera = async () => {
        try {
            const html5Qr = new Html5Qrcode('qr-reader-container');
            scannerRef.current = html5Qr;
            setCameraActive(true);
            await html5Qr.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 220, height: 220 } },
                (decodedText) => {
                    setManualCode(decodedText);
                    void stopCamera();
                    void verifyCode(decodedText);
                },
                () => {
                    // ignore per-frame scan misses
                }
            );
        } catch {
            setCameraActive(false);
            toast.error('Kamera tidak tersedia atau izin ditolak. Gunakan input manual kode booking.');
        }
    };

    return (
        <TadulakoLayout>
            <Head title="Scanner QR Check-In Mitra" />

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
                            Validasi E-Ticket QR Code (Check-In)
                        </h1>
                        <p className="text-sm text-[#64748B]">
                            Scan QR Code wisatawan menggunakan kamera browser atau masukkan kode booking secara manual.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Scanner & Manual Input */}
                    <div className="lg:col-span-6 space-y-5">
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                                    <QrCode className="h-5 w-5 text-[#0F766E]" />
                                    Kamera QR Scanner
                                </span>
                                {cameraActive ? (
                                    <button
                                        type="button"
                                        onClick={() => void stopCamera()}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#DC2626]"
                                    >
                                        <CameraOff className="h-4 w-4" />
                                        Matikan Kamera
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => void startCamera()}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
                                    >
                                        <Camera className="h-4 w-4" />
                                        Aktifkan Kamera
                                    </button>
                                )}
                            </div>

                            <div
                                id="qr-reader-container"
                                className="min-h-[240px] w-full overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-[#64748B]"
                            >
                                {!cameraActive && 'Klik "Aktifkan Kamera" untuk mulai memindai QR E-Ticket'}
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    void verifyCode(manualCode);
                                }}
                                className="pt-2 space-y-2"
                            >
                                <label className="text-xs font-bold text-slate-700">
                                    Atau Input Kode Booking Manual
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                        <input
                                            type="text"
                                            value={manualCode}
                                            onChange={(e) => setManualCode(e.target.value)}
                                            placeholder="Contoh: TDL-20261201-0001"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm font-mono uppercase focus:border-[#0F766E] focus:bg-white focus:outline-none"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={verifying || !manualCode.trim()}
                                        className="rounded-xl bg-[#0F766E] px-5 py-2 text-xs font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
                                    >
                                        {verifying ? 'Validasi...' : 'Check-In'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Scan Result Banner */}
                        {scanResult && (
                            <div
                                className={`rounded-2xl border-2 p-5 shadow-sm flex items-start gap-3 ${
                                    scanResult.ok
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                                        : 'border-red-300 bg-red-50 text-red-950'
                                }`}
                            >
                                {scanResult.ok ? (
                                    <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                                ) : (
                                    <XCircle className="h-6 w-6 text-[#DC2626] shrink-0 mt-0.5" />
                                )}
                                <div className="space-y-1 text-xs">
                                    <div className="text-sm font-extrabold">
                                        {scanResult.ok ? 'VALID — CHECK-IN BERHASIL' : 'TIDAK VALID'}
                                    </div>
                                    <p>{scanResult.message}</p>
                                    {scanResult.booking && (
                                        <div className="pt-1 text-[11px] font-medium opacity-85">
                                            Kode: {scanResult.booking.booking_code} &bull; Destinasi:{' '}
                                            {scanResult.booking.destination?.name} ({scanResult.booking.quantity} tiket)
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Today's Bookings Quick Reference */}
                    <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Daftar Tiket Kunjungan Hari Ini ({bookings.length})
                            </h2>
                            <p className="text-xs text-[#64748B]">
                                Klik kode booking di bawah untuk menguji validasi Check-In dengan cepat.
                            </p>
                        </div>

                        <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                            {bookings.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-[#64748B]">
                                    Belum ada kunjungan terjadwal hari ini untuk destinasi Anda.
                                </div>
                            ) : (
                                bookings.map((b) => (
                                    <div
                                        key={b.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-slate-900">
                                                    {b.booking_code}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                        b.booking_status === 'checked_in'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-teal-100 text-[#0F766E]'
                                                    }`}
                                                >
                                                    {b.booking_status}
                                                </span>
                                            </div>
                                            <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                                                {b.user?.name} ({b.quantity} orang)
                                            </div>
                                            <div className="text-[11px] text-[#64748B] truncate">
                                                {b.destination?.name}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setManualCode(b.booking_code);
                                                void verifyCode(b.booking_code);
                                            }}
                                            disabled={verifying || b.booking_status === 'checked_in'}
                                            className="shrink-0 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white disabled:opacity-40"
                                        >
                                            {b.booking_status === 'checked_in' ? 'Sudah Masuk' : 'Validasi'}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </TadulakoLayout>
    );
}
