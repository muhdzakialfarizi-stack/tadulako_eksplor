<?php

namespace Database\Seeders;

use App\Models\Accommodation;
use Illuminate\Database\Seeder;

class AccommodationSeeder extends Seeder
{
    public function run(): void
    {
        Accommodation::query()->delete();

        $regencyData = [
            'Kota Palu' => [-0.8917, 119.8707, ['Grand Duta Palu Hotel', 'Sutan Raja Hotel Palu', 'Swiss-Belhotel Silae Palu', 'Jazz Hotel Palu', 'Roemah Tadulako Homestay', 'Best Western Plus Coco Palu']],
            'Sigi' => [-1.3850, 119.9650, ['Lore Lindu Eco Lodge', 'Bora Hot Springs Villa', 'Biromaru Garden Homestay', 'Napu Highland Guesthouse', 'Sigi Riverside Cottage', 'Lembah Palu Inn']],
            'Donggala' => [-0.6780, 119.7440, ['Prince John Dive Resort', 'Tanjung Karang Beach Cottage', 'Donggala Heritage Villa', 'Banawa Bay Homestay', 'Pusentasi Reef Guesthouse', 'Labuan Bajo Sulteng Lodge']],
            'Parigi Moutong' => [-0.8150, 120.1750, ['Hotel Oktaria Parigi', 'Moutong Seaside Resort', 'Tomini Bay Homestay', 'Khatulistiwa Inn Parigi', 'Tinombo Beach Villa', 'Sausu Green Guesthouse']],
            'Poso' => [-1.3959, 120.7524, ['Siuri Lake Cottages Tentena', 'Ancyra Hotel Poso', 'Hotel Wisata Tentena', 'Danau Poso Eco Resort', 'Bada Valley Homestay', 'Pamona Heritage Guesthouse']],
            'Tojo Una-Una' => [-0.8550, 121.5850, ['Togean Kadidiri Paradise Resort', 'Black Marlin Dive Resort', 'Fadhila Cottages Togean', 'AmpanaMarina Hotel', 'Una-Una Eco Lodge', 'Malenge Reef Homestay']],
            'Banggai' => [-0.9492, 122.7875, ['Estrella Hotel & Conference Luwuk', 'Swiss-Belinn Luwuk', 'Santika Luwuk Hotel', 'Kilo Lima Beach Villa', 'Pagimana Bay Homestay', 'Luwuk Hill Guesthouse']],
            'Banggai Kepulauan' => [-1.3500, 123.3100, ['Paisupok Lake Homestay', 'Salakan Bay Hotel', 'Peleng Island Eco Villa', 'Tinangkung Coastal Guesthouse', 'Peling Dive Lodge', 'Banggai Karst Inn']],
            'Banggai Laut' => [-1.5950, 123.4950, ['Keraton Banggai Heritage Hotel', 'Banggai Laut Sea Resort', 'Labuan Sena Homestay', 'Bokan Archipelago Villa', 'Tanjung Nipa Guesthouse', 'Sambiut Bay Cottage']],
            'Morowali' => [-2.4550, 121.9550, ['Metro Hotel Bungku', 'Sombori Island Floating Villa', 'Bungku Bay Resort', 'Bahodopi Executive Inn', 'Mbokitta Eco Homestay', 'Matarape Reef Guesthouse']],
            'Morowali Utara' => [-1.9850, 121.3350, ['Kolonodale Bay Hotel', 'Tomori Gulf Resort', 'Mori Highland Homestay', 'Beteleme Garden Villa', 'Soyo Jaya Guesthouse', 'Petasia Waterfront Inn']],
            'Tolitoli' => [1.0380, 120.8180, ['Hotel Mitra Tolitoli', 'Lutungan Island Cottage', 'Nopi Beach Villa', 'Baolan Heritage Homestay', 'Dako Mountain Basecamp Lodge', 'Sabang Bay Guesthouse']],
            'Buol' => [1.1680, 121.4380, ['Hotel Surya Wisata Buol', 'Leok Beach Resort', 'Paleleh Bay Homestay', 'Biau Executive Guesthouse', 'Pogogul Foothill Villa', 'Momunu Riverside Inn']],
        ];

        $types = ['Hotel', 'Homestay', 'Resort', 'Villa', 'Guesthouse'];
        $rows = [];
        $now = now();

        foreach ($regencyData as $regency => [$lat, $lng, $names]) {
            foreach ($names as $idx => $name) {
                $hash = crc32($regency.$name);
                $latOffset = (($hash % 120) - 60) / 1000.0;
                $lngOffset = (((int) ($hash / 120) % 120) - 60) / 1000.0;
                $minPrice = (int) (180000 + (($hash % 6) * 80000));
                $maxPrice = $minPrice + 250000 + (($hash % 4) * 100000);

                $rows[] = [
                    'name' => $name,
                    'regency' => $regency,
                    'type' => $types[$idx % count($types)],
                    'latitude' => round($lat + $latOffset, 6),
                    'longitude' => round($lng + $lngOffset, 6),
                    'price_per_night_min' => $minPrice,
                    'price_per_night_max' => $maxPrice,
                    'rating' => round(4.0 + (($hash % 10) / 10.0), 1),
                    'contact_phone' => sprintf('+62 812-%04d-%04d', ($hash % 8999) + 1000, (($hash >> 4) % 8999) + 1000),
                    'address' => "Jl. Pariwisata No. ".(($hash % 95) + 5).", {$regency}, Sulawesi Tengah",
                    'click_count' => 25 + ($hash % 420),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        Accommodation::insert($rows);
    }
}
