export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount || 0);
}

export function formatNumber(num: number): string {
    return new Intl.NumberFormat('id-ID').format(num || 0);
}

export function formatDateId(dateStr: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export const VEHICLE_LABELS: Record<string, string> = {
    MPV: 'Mobil MPV / City Car',
    SUV_4x4: 'Mobil 4x4 / SUV',
    Speedboat: 'Speedboat Kepulauan',
    Ferry: 'Kapal Ferry Penyeberangan',
    Motor_Trail: 'Motor Trail / Adventure',
};

export const MOUNTAIN_STATUS_META: Record<
    'open' | 'caution' | 'closed',
    { label: string; className: string; dotColor: string }
> = {
    open: {
        label: 'Jalur Buka — Wajib SIMAKSI',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        dotColor: 'bg-emerald-600',
    },
    caution: {
        label: 'Waspada Cuaca — Wajib SIMAKSI',
        className: 'bg-amber-100 text-amber-800 border-amber-200',
        dotColor: 'bg-amber-500',
    },
    closed: {
        label: 'Jalur Tutup Sementara',
        className: 'bg-red-100 text-red-800 border-red-200',
        dotColor: 'bg-red-600',
    },
};

export const INDONESIAN_PROVINCES: string[] = [
    'Sulawesi Tengah',
    'DKI Jakarta',
    'Jawa Barat',
    'Jawa Tengah',
    'DI Yogyakarta',
    'Jawa Timur',
    'Banten',
    'Bali',
    'Sulawesi Selatan',
    'Sulawesi Utara',
    'Sulawesi Tenggara',
    'Gorontalo',
    'Sulawesi Barat',
    'Kalimantan Timur',
    'Kalimantan Selatan',
    'Kalimantan Barat',
    'Kalimantan Tengah',
    'Kalimantan Utara',
    'Sumatera Utara',
    'Sumatera Barat',
    'Sumatera Selatan',
    'Aceh',
    'Riau',
    'Kepulauan Riau',
    'Jambi',
    'Bengkulu',
    'Lampung',
    'Bangka Belitung',
    'Nusa Tenggara Barat',
    'Nusa Tenggara Timur',
    'Maluku',
    'Maluku Utara',
    'Papua',
    'Papua Barat',
    'Papua Selatan',
    'Papua Tengah',
    'Papua Pegunungan',
    'Papua Barat Daya',
];
