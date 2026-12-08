import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    MapPin,
    Mountain,
    QrCode,
    Settings,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import TadulakoLayout from '@/layouts/TadulakoLayout';
import { formatDateId, formatNumber, formatRupiah, MOUNTAIN_STATUS_META } from '@/lib/formatters';
import type { Booking, Destination } from '@/types/tadulako';

interface Props {
    destinations: Destination[];
    kpis: {
        managed_count: number;
        today_visitors: number;
        today_checked_in: number;
        net_revenue: number;
        total_visitors: number;
    };
    recentBookings: Booking[];
    monthlyRevenue: { month: string; net_revenue: number; visitors: number }[];
}

export default function PartnerDashboard({
    destinations,
    kpis,
    recentBookings,
    monthlyRevenue,
}: Props) {
    return (
        <TadulakoLayout>
            <Head title="Dashboard Mitra Pengelola" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                            Portal Mitra Pengelola
                        </span>
                        <h1 className="text-2xl font-extrabold text-slate-900">
                            Ringkasan Operasional &amp; Pendapatan Mitra (95%)
                        </h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/partner/destinations"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            <Settings className="h-4 w-4" />
                            Kelola Kuota &amp; Jalur
                        </Link>
                        <Link
                            href="/partner/scanner"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#115E59]"
                        >
                            <QrCode className="h-4 w-4" />
                            Buka Scanner QR Check-In
                        </Link>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                            <span>Pendapatan Bersih (95%)</span>
                            <Wallet className="h-4 w-4 text-[#0F766E]" />
                        </div>
                        <div className="mt-2 text-2xl font-extrabold text-[#0F766E]">
                            {formatRupiah(kpis.net_revenue)}
                        </div>
                        <div className="mt-1 text-[11px] text-[#64748B]">
                            Setelah komisi platform 5%
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                            <span>Kunjungan Hari Ini</span>
                            <Users className="h-4 w-4 text-[#0284C7]" />
                        </div>
                        <div className="mt-2 text-2xl font-extrabold text-slate-900">
                            {formatNumber(kpis.today_visitors)} Orang
                        </div>
                        <div className="mt-1 text-[11px] text-[#64748B]">
                            Check-In hari ini: {kpis.today_checked_in} orang
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                            <span>Total Pengunjung Lunas</span>
                            <TrendingUp className="h-4 w-4 text-[#D97706]" />
                        </div>
                        <div className="mt-2 text-2xl font-extrabold text-slate-900">
                            {formatNumber(kpis.total_visitors)}
                        </div>
                        <div className="mt-1 text-[11px] text-[#64748B]">
                            Akumulasi seluruh destinasi Anda
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                            <span>Destinasi Dikelola</span>
                            <MapPin className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div className="mt-2 text-2xl font-extrabold text-slate-900">
                            {kpis.managed_count} Lokasi
                        </div>
                        <div className="mt-1 text-[11px] text-[#64748B]">
                            Termasuk jalur gunung &amp; bahari
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Monthly Net Revenue Chart */}
                    <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900">
                            Tren Pendapatan Bersih Mitra per Bulan (95%)
                        </h2>
                        <p className="text-xs text-[#64748B] mb-4">
                            Ringkasan pendapatan tiket masuk yang telah terverifikasi lunas.
                        </p>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyRevenue}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                                    <Tooltip
                                        formatter={(value: unknown) => [formatRupiah(Number(value)), 'Pendapatan Mitra']}
                                    />
                                    <Bar dataKey="net_revenue" fill="#0F766E" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Quota Today per Destination */}
                    <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-bold text-slate-900">Okupansi Kuota Hari Ini</h2>
                            <Link href="/partner/destinations" className="text-xs font-semibold text-[#0F766E] hover:underline">
                                Ubah Kuota
                            </Link>
                        </div>

                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                            {destinations.map((d) => {
                                const booked = d.booked_today ?? 0;
                                const pct = Math.min(100, Math.round((booked / Math.max(1, d.daily_quota)) * 100));
                                const mountainMeta = d.is_mountain
                                    ? MOUNTAIN_STATUS_META[d.mountain_status ?? 'open']
                                    : null;

                                return (
                                    <div key={d.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1.5">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="font-bold text-slate-900 truncate">{d.name}</span>
                                            <span className="font-semibold text-[#0F766E] shrink-0">
                                                Sisa {d.remaining_today}/{d.daily_quota}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-[#0F766E]"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        {mountainMeta && (
                                            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${mountainMeta.className}`}>
                                                <Mountain className="h-3 w-3" />
                                                {mountainMeta.label}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Recent Bookings */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-slate-900">Transaksi &amp; Check-In Terbaru</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-[#64748B]">
                                    <th className="py-2.5 pr-4">Kode Booking</th>
                                    <th className="py-2.5 pr-4">Wisatawan</th>
                                    <th className="py-2.5 pr-4">Destinasi</th>
                                    <th className="py-2.5 pr-4">Tgl Kunjungan</th>
                                    <th className="py-2.5 pr-4">Qty</th>
                                    <th className="py-2.5 pr-4">Bersih (95%)</th>
                                    <th className="py-2.5">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentBookings.map((b) => (
                                    <tr key={b.id} className="hover:bg-slate-50/80">
                                        <td className="py-2.5 pr-4 font-mono font-bold text-slate-800">
                                            {b.booking_code}
                                        </td>
                                        <td className="py-2.5 pr-4">
                                            <div className="font-semibold text-slate-900">{b.user?.name}</div>
                                            <div className="text-[11px] text-[#64748B]">{b.user?.origin_province}</div>
                                        </td>
                                        <td className="py-2.5 pr-4 text-slate-700">{b.destination?.name}</td>
                                        <td className="py-2.5 pr-4 text-slate-700">{formatDateId(b.visit_date)}</td>
                                        <td className="py-2.5 pr-4 font-bold">{b.quantity}</td>
                                        <td className="py-2.5 pr-4 font-bold text-[#0F766E]">
                                            {formatRupiah(b.partner_net_amount)}
                                        </td>
                                        <td className="py-2.5">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    b.booking_status === 'checked_in'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : b.booking_status === 'cancelled'
                                                          ? 'bg-red-100 text-red-700'
                                                          : 'bg-teal-100 text-[#0F766E]'
                                                }`}
                                            >
                                                {b.booking_status === 'checked_in' && <CheckCircle2 className="h-3 w-3" />}
                                                {b.booking_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </TadulakoLayout>
    );
}
