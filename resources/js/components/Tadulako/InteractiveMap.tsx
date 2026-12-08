import { Link } from '@inertiajs/react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { formatRupiah } from '@/lib/formatters';
import type { Accommodation } from '@/types/tadulako';

export interface MapMarkerItem {
    id: number;
    name: string;
    slug?: string;
    regency: string;
    category?: string;
    latitude: number;
    longitude: number;
    ticket_price?: number;
    has_onsite_lodging?: boolean;
    is_mountain?: boolean;
    mountain_status?: string | null;
}

interface Props {
    markers: MapMarkerItem[];
    accommodations?: Accommodation[];
    center?: [number, number];
    zoom?: number;
    heightClass?: string;
}

function createPinIcon(color: string, label: string): L.DivIcon {
    return L.divIcon({
        className: 'custom-tadulako-pin',
        html: `<div style="background:${color};width:28px;height:28px;border-radius:9999px;border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(15,23,42,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:11px;">${label}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
    });
}

const iconDefault = createPinIcon('#0F766E', '★');
const iconOnsite = createPinIcon('#D97706', '⌂');
const iconMountain = createPinIcon('#DC2626', '▲');
const iconHotel = createPinIcon('#0284C7', 'H');

export default function InteractiveMap({
    markers,
    accommodations = [],
    center = [-1.1, 120.9],
    zoom = 7,
    heightClass = 'h-[480px]',
}: Props) {
    return (
        <div className={`w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm ${heightClass}`}>
            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={true}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {markers.map((item) => {
                    const icon = item.is_mountain
                        ? iconMountain
                        : item.has_onsite_lodging
                          ? iconOnsite
                          : iconDefault;

                    return (
                        <Marker
                            key={`dest-${item.id}`}
                            position={[Number(item.latitude), Number(item.longitude)]}
                            icon={icon}
                        >
                            <Popup>
                                <div className="min-w-[190px] space-y-1.5 text-xs">
                                    <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                                    <div className="text-slate-600">
                                        {item.regency} {item.category ? `• ${item.category}` : ''}
                                    </div>
                                    {typeof item.ticket_price === 'number' && (
                                        <div className="font-semibold text-[#0F766E]">
                                            Tiket: {formatRupiah(item.ticket_price)}
                                        </div>
                                    )}
                                    {item.has_onsite_lodging && (
                                        <div className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                            Tersedia Penginapan On-Site
                                        </div>
                                    )}
                                    {item.slug && (
                                        <div className="pt-1">
                                            <Link
                                                href={`/destinations/${item.slug}`}
                                                className="inline-block rounded-md bg-[#0F766E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#115E59]"
                                            >
                                                Lihat Detail &amp; Kuota
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}

                {accommodations.map((acc) => (
                    <Marker
                        key={`acc-${acc.id}`}
                        position={[Number(acc.latitude), Number(acc.longitude)]}
                        icon={iconHotel}
                    >
                        <Popup>
                            <div className="min-w-[180px] space-y-1 text-xs">
                                <div className="font-bold text-[#0284C7]">{acc.name}</div>
                                <div className="text-slate-600">
                                    {acc.type} • Rating {acc.rating}★
                                </div>
                                {typeof acc.distance_km === 'number' && (
                                    <div className="text-slate-700 font-medium">
                                        Jarak: {acc.distance_km.toFixed(1)} km dari destinasi
                                    </div>
                                )}
                                <div className="font-semibold text-slate-900">
                                    {formatRupiah(acc.price_per_night_min)} – {formatRupiah(acc.price_per_night_max)}/mlm
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
