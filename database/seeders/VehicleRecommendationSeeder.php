<?php

namespace Database\Seeders;

use App\Models\Destination;
use App\Models\VehicleRecommendation;
use Illuminate\Database\Seeder;

class VehicleRecommendationSeeder extends Seeder
{
    public function run(): void
    {
        VehicleRecommendation::query()->delete();

        $destinations = Destination::all();
        $rows = [];
        $now = now();

        foreach ($destinations as $destination) {
            $dist = max(8.0, (float) $destination->distance_from_palu_km);
            $regency = $destination->regency;
            $isIsland = in_array($regency, ['Tojo Una-Una', 'Banggai Kepulauan', 'Banggai Laut'], true)
                || $destination->category === 'Bahari';

            if ($isIsland) {
                $hub = match ($regency) {
                    'Tojo Una-Una' => 'Pelabuhan Ampana / Bandara Tanjung Api',
                    'Banggai Kepulauan', 'Banggai Laut' => 'Pelabuhan Luwuk / Bandara Syukuran Aminuddin Amir',
                    default => 'Pelabuhan Pantoloan Palu',
                };

                $rows[] = [
                    'destination_id' => $destination->id,
                    'transit_hub' => $hub,
                    'vehicle_type' => 'Speedboat',
                    'estimated_distance_km' => round(min(95, max(15, $dist * 0.25)), 1),
                    'estimated_duration' => '1 jam 30 menit – 2 jam 30 menit',
                    'estimated_cost_rp' => 350000,
                    'road_condition_note' => 'Akses laut kepulauan dengan ombak tenang pagi hari; disarankan berangkat sebelum pukul 10.00 WITA.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $rows[] = [
                    'destination_id' => $destination->id,
                    'transit_hub' => $hub,
                    'vehicle_type' => 'Ferry',
                    'estimated_distance_km' => round(min(110, max(20, $dist * 0.30)), 1),
                    'estimated_duration' => '3 jam 30 menit – 4 jam 30 menit',
                    'estimated_cost_rp' => 125000,
                    'road_condition_note' => 'Alternatif ekonomis kapal penyeberangan reguler antar pulau.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            } elseif ($destination->is_mountain || $destination->category === 'Air Terjun') {
                $rows[] = [
                    'destination_id' => $destination->id,
                    'transit_hub' => 'Bandara Mutiara SIS Al-Jufrie Palu',
                    'vehicle_type' => 'SUV_4x4',
                    'estimated_distance_km' => round($dist, 1),
                    'estimated_duration' => $this->formatDuration($dist, 42),
                    'estimated_cost_rp' => (int) (max(350000, round($dist * 6500, -3))),
                    'road_condition_note' => 'Jalur pegunungan menanjak & berbatu di segmen akhir; sangat disarankan kendaraan 4x4/high-clearance.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $rows[] = [
                    'destination_id' => $destination->id,
                    'transit_hub' => "Terminal / Kota {$regency}",
                    'vehicle_type' => 'Motor_Trail',
                    'estimated_distance_km' => round(min($dist, 45), 1),
                    'estimated_duration' => '1 jam 15 menit',
                    'estimated_cost_rp' => 150000,
                    'road_condition_note' => 'Ideal untuk akses cepat menuju pos/basecamp awal jalur.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            } else {
                $useSuvPrimary = $dist > 180 || in_array($regency, ['Morowali', 'Morowali Utara', 'Buol', 'Tolitoli'], true);
                $primaryType = $useSuvPrimary ? 'SUV_4x4' : 'MPV';

                $rows[] = [
                    'destination_id' => $destination->id,
                    'transit_hub' => 'Bandara Mutiara SIS Al-Jufrie Palu',
                    'vehicle_type' => $primaryType,
                    'estimated_distance_km' => round($dist, 1),
                    'estimated_duration' => $this->formatDuration($dist, 52),
                    'estimated_cost_rp' => (int) (max(250000, round($dist * 5000, -3))),
                    'road_condition_note' => $useSuvPrimary
                        ? 'Perjalanan lintas kabupaten Trans-Sulawesi dengan beberapa tikungan perbukitan; jalan utama beraspal baik.'
                        : 'Akses jalan raya beraspal mulus dan nyaman untuk rombongan keluarga dengan mobil MPV/City Car.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        foreach (array_chunk($rows, 200) as $chunk) {
            VehicleRecommendation::insert($chunk);
        }
    }

    private function formatDuration(float $km, float $speedKmh): string
    {
        $minutes = (int) round(($km / $speedKmh) * 60);
        $hours = intdiv($minutes, 60);
        $rem = $minutes % 60;

        if ($hours === 0) {
            return "{$rem} menit";
        }

        return "{$hours} jam {$rem} menit";
    }
}
