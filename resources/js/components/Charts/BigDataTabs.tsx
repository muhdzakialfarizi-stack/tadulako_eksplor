import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ComposedChart,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import ChartCard from '@/components/Charts/ChartCard';
import { formatNumber, formatRupiah } from '@/lib/formatters';

const PALETTE = [
    '#0F766E',
    '#0284C7',
    '#D97706',
    '#10B981',
    '#6366F1',
    '#EC4899',
    '#8B5CF6',
    '#14B8A6',
];

export interface Tab1Data {
    chart1: {
        month: string;
        gross_revenue: number;
        platform_commission: number;
        partner_net: number;
    }[];
    chart2: { date: string; bookings_count: number; tickets_count: number }[];
    chart3: { regency: string; revenue: number; bookings_count: number }[];
    chart4: {
        month: string;
        weekday_revenue: number;
        weekend_revenue: number;
    }[];
}

export interface Tab2Data {
    chart5: { province: string; visitors: number; bookings_count: number }[];
    chart6: { category: string; visitors: number }[];
    chart7: { bucket: string; bookings_count: number }[];
    chart8: { segment: string; count: number }[];
}

export interface Tab3Data {
    chart9: { name: string; regency: string; visitors: number }[];
    chart10: { name: string; filled_pct: number; remaining_pct: number }[];
    chart11: {
        month: string;
        checked_in: number;
        active_paid: number;
        no_show: number;
    }[];
    chart12: {
        name: string;
        total_visitors: number;
        simaksi_compliant: number;
        mountain_status: string;
    }[];
}

export interface Tab4Data {
    chart13: {
        month: string;
        cancellation_rate: number;
        cancelled_count: number;
    }[];
    chart14: {
        month: string;
        paid: number;
        cancelled: number;
        rescheduled: number;
    }[];
    chart15: { reason: string; count: number }[];
    chart16: {
        regency: string;
        refund_amount: number;
        cancelled_count: number;
    }[];
}

export interface Tab5Data {
    chart17: { vehicle_type: string; count: number }[];
    chart18: {
        category: string;
        with_onsite: number;
        without_onsite: number;
    }[];
    chart19: {
        name: string;
        regency: string;
        type: string;
        click_count: number;
    }[];
    chart20: {
        regency: string;
        destination_count: number;
        avg_ticket_price: number;
    }[];
}

const rpTick = (v: number) =>
    v >= 1_000_000
        ? `${(v / 1_000_000).toFixed(1)}jt`
        : `${Math.round(v / 1000)}rb`;

export function Tab1View({ data }: { data: Tab1Data }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
                number={1}
                title="Total Pendapatan Kotor vs Komisi Platform (5%) per Bulan"
                subtitle="Agregasi nilai transaksi lunas dan porsi komisi 5% platform"
                chartType="Area Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.chart1}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={rpTick} />
                        <Tooltip
                            formatter={(val: unknown) =>
                                formatRupiah(Number(val))
                            }
                        />
                        <Legend />
                        <Area
                            type="monotone"
                            dataKey="gross_revenue"
                            name="Pendapatan Kotor"
                            stroke="#0F766E"
                            fill="#0F766E"
                            fillOpacity={0.22}
                        />
                        <Area
                            type="monotone"
                            dataKey="platform_commission"
                            name="Komisi Platform (5%)"
                            stroke="#D97706"
                            fill="#D97706"
                            fillOpacity={0.35}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={2}
                title="Tren Jumlah Transaksi Booking Harian (30 Hari Terakhir)"
                subtitle="Fluktuasi jumlah transaksi dan tiket terjual harian"
                chartType="Line Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.chart2}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="bookings_count"
                            name="Transaksi"
                            stroke="#0F766E"
                            strokeWidth={2.5}
                            dot={{ r: 3 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="tickets_count"
                            name="Total Tiket"
                            stroke="#0284C7"
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={3}
                title="Distribusi Pendapatan per Kabupaten/Kota (13 Wilayah)"
                subtitle="Kontribusi nilai transaksi kotor pada setiap daerah Sulawesi Tengah"
                chartType="Horizontal Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chart3}
                        layout="vertical"
                        margin={{ left: 30 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                            type="number"
                            tick={{ fontSize: 10 }}
                            tickFormatter={rpTick}
                        />
                        <YAxis
                            dataKey="regency"
                            type="category"
                            width={115}
                            tick={{ fontSize: 10 }}
                        />
                        <Tooltip
                            formatter={(val: unknown) =>
                                formatRupiah(Number(val))
                            }
                        />
                        <Bar
                            dataKey="revenue"
                            name="Pendapatan"
                            fill="#0284C7"
                            radius={[0, 6, 6, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={4}
                title="Perbandingan Nilai Transaksi: Weekday vs Weekend"
                subtitle="Hari kerja (Senin–Jumat) dibandingkan akhir pekan (Sabtu–Minggu)"
                chartType="Grouped Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart4}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} tickFormatter={rpTick} />
                        <Tooltip
                            formatter={(val: unknown) =>
                                formatRupiah(Number(val))
                            }
                        />
                        <Legend />
                        <Bar
                            dataKey="weekday_revenue"
                            name="Weekday"
                            fill="#0F766E"
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar
                            dataKey="weekend_revenue"
                            name="Weekend"
                            fill="#D97706"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
}

export function Tab2View({ data }: { data: Tab2Data }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
                number={5}
                title="Asal Provinsi Wisatawan (Skala Nasional - Top 10 Provinsi)"
                subtitle="Sebaran jumlah pengunjung berdasarkan provinsi domisili nasional"
                chartType="Horizontal Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chart5}
                        layout="vertical"
                        margin={{ left: 30 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis
                            dataKey="province"
                            type="category"
                            width={135}
                            tick={{ fontSize: 11 }}
                        />
                        <Tooltip
                            formatter={(val: unknown) =>
                                `${formatNumber(Number(val))} Pengunjung`
                            }
                        />
                        <Bar
                            dataKey="visitors"
                            name="Jumlah Pengunjung"
                            fill="#0F766E"
                            radius={[0, 6, 6, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={6}
                title="Distribusi Jumlah Pengunjung per Kategori Destinasi"
                subtitle="Proporsi minat pengunjung pada tiap kategori wisata"
                chartType="Donut Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data.chart6}
                            dataKey="visitors"
                            nameKey="category"
                            innerRadius={55}
                            outerRadius={95}
                            paddingAngle={3}
                            label
                        >
                            {data.chart6.map((_, idx) => (
                                <Cell
                                    key={idx}
                                    fill={PALETTE[idx % PALETTE.length]}
                                />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(val: unknown) =>
                                `${formatNumber(Number(val))} Pengunjung`
                            }
                        />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={7}
                title="Pola Waktu Pemesanan (Lead Time: H-1, H-3, H-7, >H-14)"
                subtitle="Jarak hari antara transaksi booking dan tanggal kunjungan"
                chartType="Column Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart7}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar
                            dataKey="bookings_count"
                            name="Jumlah Booking"
                            fill="#0284C7"
                            radius={[6, 6, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={8}
                title="Rasio Wisatawan Baru vs Wisatawan Berulang (Repeat Visitors)"
                subtitle="Perbandingan pengguna yang melakukan 1x vs >1x transaksi lunas"
                chartType="Pie Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data.chart8}
                            dataKey="count"
                            nameKey="segment"
                            outerRadius={95}
                            label
                        >
                            <Cell fill="#0F766E" />
                            <Cell fill="#D97706" />
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
}

export function Tab3View({ data }: { data: Tab3Data }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
                number={9}
                title="Top 10 Destinasi Paling Banyak Dikunjungi"
                subtitle="Peringkat destinasi dengan akumulasi pengunjung terbanyak"
                chartType="Horizontal Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chart9}
                        layout="vertical"
                        margin={{ left: 40 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis
                            dataKey="name"
                            type="category"
                            width={180}
                            tick={{ fontSize: 10 }}
                        />
                        <Tooltip
                            formatter={(val: unknown) =>
                                `${formatNumber(Number(val))} Pengunjung`
                            }
                        />
                        <Bar
                            dataKey="visitors"
                            name="Pengunjung"
                            fill="#0F766E"
                            radius={[0, 6, 6, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={10}
                title="Tingkat Okupansi Kuota Harian (% Terisi dari 100/Hari)"
                subtitle="Rata-rata keterisian kuota harian pada destinasi populer"
                chartType="Stacked Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart10}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 11 }} unit="%" />
                        <Tooltip />
                        <Legend />
                        <Bar
                            dataKey="filled_pct"
                            name="Terisi (%)"
                            stackId="a"
                            fill="#0F766E"
                        />
                        <Bar
                            dataKey="remaining_pct"
                            name="Tersisa (%)"
                            stackId="a"
                            fill="#E2E8F0"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={11}
                title="Rasio Status Tiket: Paid vs Checked-In vs No-Show"
                subtitle="Realisasi kedatangan wisatawan di lokasi wisata per bulan"
                chartType="Stacked Column"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart11}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar
                            dataKey="checked_in"
                            name="Checked-In"
                            stackId="st"
                            fill="#0F766E"
                        />
                        <Bar
                            dataKey="active_paid"
                            name="Paid (Menunggu Kunjungan)"
                            stackId="st"
                            fill="#0284C7"
                        />
                        <Bar
                            dataKey="no_show"
                            name="No-Show"
                            stackId="st"
                            fill="#DC2626"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={12}
                title="Statistik Kunjungan & Kepatuhan SIMAKSI Khusus 7 Destinasi Gunung"
                subtitle="Total pendaki vs kepatuhan persetujuan SIMAKSI pada 7 gunung Sulteng"
                chartType="Grouped Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart12}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar
                            dataKey="total_visitors"
                            name="Total Pendaki"
                            fill="#0284C7"
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar
                            dataKey="simaksi_compliant"
                            name="Patuh SIMAKSI"
                            fill="#D97706"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
}

export function Tab4View({ data }: { data: Tab4Data }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
                number={13}
                title="Tren Tingkat Pembatalan (Cancellation Rate) Bulanan"
                subtitle="Persentase tiket yang dibatalkan sebelum H-3 setiap bulan"
                chartType="Line Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.chart13}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} unit="%" />
                        <Tooltip formatter={(val: unknown) => `${Number(val)}%`} />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="cancellation_rate"
                            name="Cancellation Rate (%)"
                            stroke="#DC2626"
                            strokeWidth={2.5}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={14}
                title="Perbandingan Booking Berhasil vs Dibatalkan vs Di-Reschedule"
                subtitle="Dinamika status transaksi sepanjang 12 bulan terakhir"
                chartType="Stacked Area"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.chart14}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Area
                            type="monotone"
                            dataKey="paid"
                            name="Berhasil (Paid)"
                            stackId="1"
                            stroke="#0F766E"
                            fill="#0F766E"
                            fillOpacity={0.65}
                        />
                        <Area
                            type="monotone"
                            dataKey="rescheduled"
                            name="Reschedule"
                            stackId="1"
                            stroke="#0284C7"
                            fill="#0284C7"
                            fillOpacity={0.65}
                        />
                        <Area
                            type="monotone"
                            dataKey="cancelled"
                            name="Dibatalkan"
                            stackId="1"
                            stroke="#DC2626"
                            fill="#DC2626"
                            fillOpacity={0.65}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={15}
                title="Alasan Utama Pembatalan Tiket Wisatawan"
                subtitle="Klasifikasi alasan pembatalan dari log pembatalan H-3"
                chartType="Horizontal Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chart15}
                        layout="vertical"
                        margin={{ left: 30 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 10 }} />
                        <YAxis
                            dataKey="reason"
                            type="category"
                            width={180}
                            tick={{ fontSize: 9 }}
                        />
                        <Tooltip />
                        <Bar
                            dataKey="count"
                            name="Jumlah Pembatalan"
                            fill="#DC2626"
                            radius={[0, 6, 6, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={16}
                title="Dampak Finansial Pembatalan & Refund per Kabupaten/Kota"
                subtitle="Total nilai refund pembatalan tiket pada masing-masing wilayah"
                chartType="Column Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart16}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                            dataKey="regency"
                            tick={{ fontSize: 9 }}
                            angle={-20}
                            textAnchor="end"
                            height={55}
                        />
                        <YAxis tick={{ fontSize: 10 }} tickFormatter={rpTick} />
                        <Tooltip
                            formatter={(val: unknown) =>
                                formatRupiah(Number(val))
                            }
                        />
                        <Bar
                            dataKey="refund_amount"
                            name="Nilai Refund"
                            fill="#DC2626"
                            radius={[6, 6, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
}

export function Tab5View({ data }: { data: Tab5Data }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
                number={17}
                title="Distribusi Rekomendasi Jenis Kendaraan Terpopuler"
                subtitle="Proporsi rekomendasi MPV, 4x4/SUV, Speedboat, Ferry, dan Motor Trail"
                chartType="Donut Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data.chart17}
                            dataKey="count"
                            nameKey="vehicle_type"
                            innerRadius={55}
                            outerRadius={95}
                            paddingAngle={3}
                            label
                        >
                            {data.chart17.map((_, idx) => (
                                <Cell
                                    key={idx}
                                    fill={PALETTE[idx % PALETTE.length]}
                                />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={18}
                title="Minat Kunjungan: Destinasi Penginapan On-Site vs Tanpa On-Site"
                subtitle="Perbandingan jumlah pengunjung berdasarkan ketersediaan lodging di lokasi"
                chartType="Grouped Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chart18}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend />
                        <Bar
                            dataKey="with_onsite"
                            name="Ada Penginapan On-Site"
                            fill="#D97706"
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar
                            dataKey="without_onsite"
                            name="Tanpa On-Site"
                            fill="#0F766E"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={19}
                title="Top 10 Penginapan/Hotel Terdekat Paling Sering Dilihat"
                subtitle="Jumlah klik rekomendasi penginapan Haversine oleh wisatawan"
                chartType="Horizontal Bar"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data.chart19}
                        layout="vertical"
                        margin={{ left: 30 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 10 }} />
                        <YAxis
                            dataKey="name"
                            type="category"
                            width={165}
                            tick={{ fontSize: 9 }}
                        />
                        <Tooltip />
                        <Bar
                            dataKey="click_count"
                            name="Klik Penginapan"
                            fill="#0284C7"
                            radius={[0, 6, 6, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                number={20}
                title="Sebaran Kepadatan Destinasi & Rata-rata Harga Tiket per Kab/Kota"
                subtitle="Kombinasi jumlah destinasi (Bar) dan rata-rata harga tiket (Line) di 13 wilayah"
                chartType="Composed Chart"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data.chart20}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                            dataKey="regency"
                            tick={{ fontSize: 10 }}
                            angle={-18}
                            textAnchor="end"
                            height={55}
                        />
                        <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            tick={{ fontSize: 10 }}
                            tickFormatter={rpTick}
                        />
                        <Tooltip />
                        <Legend />
                        <Bar
                            yAxisId="left"
                            dataKey="destination_count"
                            name="Jumlah Destinasi"
                            fill="#0F766E"
                            radius={[6, 6, 0, 0]}
                        />
                        <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="avg_ticket_price"
                            name="Rata-rata Harga Tiket (Rp)"
                            stroke="#D97706"
                            strokeWidth={2.5}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
}
