export interface OnsiteLodgingInfo {
    name: string;
    types: string[];
    price_range: string;
    facilities: string[];
    contact: string;
}

export interface VehicleRecommendation {
    id: number;
    destination_id: number;
    transit_hub: string;
    vehicle_type: 'MPV' | 'SUV_4x4' | 'Speedboat' | 'Ferry' | 'Motor_Trail';
    estimated_distance_km: number;
    estimated_duration: string;
    estimated_cost_rp: number;
    road_condition_note: string | null;
}

export interface Destination {
    id: number;
    partner_id: number | null;
    external_code: string | null;
    name: string;
    slug: string;
    regency: string;
    category: string;
    description: string | null;
    address_detail: string | null;
    facilities: string[] | null;
    latitude: number;
    longitude: number;
    ticket_price: number;
    daily_quota: number;
    is_mountain: boolean;
    mountain_status: 'open' | 'caution' | 'closed' | null;
    elevation_mdpl: number | null;
    requires_simaksi: boolean;
    has_onsite_lodging: boolean;
    onsite_lodging_info: OnsiteLodgingInfo | null;
    distance_from_palu_km: number;
    image_url: string | null;
    source_document?: string | null;
    source_url?: string | null;
    is_active: boolean;
    primary_vehicle_recommendation?: VehicleRecommendation | null;
    remaining_today?: number;
    booked_today?: number;
}

export interface Accommodation {
    id: number;
    name: string;
    regency: string;
    type: 'Hotel' | 'Homestay' | 'Resort' | 'Villa' | 'Guesthouse';
    latitude: number;
    longitude: number;
    price_per_night_min: number;
    price_per_night_max: number;
    rating: number;
    contact_phone: string | null;
    address: string | null;
    click_count: number;
    distance_km?: number;
}

export interface BookingLog {
    id: number;
    booking_id: number;
    action: 'created' | 'paid' | 'rescheduled' | 'cancelled' | 'checked_in';
    old_visit_date: string | null;
    new_visit_date: string | null;
    notes: string | null;
    created_at: string;
}

export interface Booking {
    id: number;
    booking_code: string;
    user_id: number;
    destination_id: number;
    visit_date: string;
    quantity: number;
    unit_price: number;
    total_amount: number;
    platform_commission: number;
    partner_net_amount: number;
    payment_status: 'pending' | 'paid' | 'expired' | 'failed' | 'refunded';
    payment_method: string | null;
    midtrans_snap_token: string | null;
    midtrans_transaction_id: string | null;
    booking_status: 'active' | 'checked_in' | 'cancelled' | 'rescheduled' | 'no_show';
    checked_in_at: string | null;
    simaksi_agreed: boolean;
    emergency_contact: string | null;
    cancel_reason: string | null;
    cancelled_at: string | null;
    created_at: string;
    destination?: Destination;
    user?: {
        id: number;
        name: string;
        email?: string;
        origin_province?: string;
    };
    logs?: BookingLog[];
    can_modify?: boolean;
    hours_until_visit?: number;
    modify_disabled_reason?: string | null;
}
