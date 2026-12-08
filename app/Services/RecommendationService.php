<?php

namespace App\Services;

use App\Models\Accommodation;
use App\Models\Destination;
use Illuminate\Database\Eloquent\Collection;

class RecommendationService
{
    public function getVehicleRecommendations(Destination $destination): Collection
    {
        return $destination->vehicleRecommendations()->orderBy('id')->get();
    }

    public function getNearbyAccommodations(Destination $destination, int $limit = 5, float $radiusKm = 50.0): Collection
    {
        $lat = (float) $destination->latitude;
        $lng = (float) $destination->longitude;

        $haversineSql = '(6371 * acos(least(1.0, cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))))';

        $nearby = Accommodation::query()
            ->select('*')
            ->selectRaw("{$haversineSql} AS distance_km", [$lat, $lng, $lat])
            ->having('distance_km', '<=', $radiusKm)
            ->orderBy('distance_km')
            ->limit($limit)
            ->get();

        if ($nearby->count() < 3) {
            return Accommodation::query()
                ->select('*')
                ->selectRaw("{$haversineSql} AS distance_km", [$lat, $lng, $lat])
                ->orderBy('distance_km')
                ->limit($limit)
                ->get();
        }

        return $nearby;
    }
}
