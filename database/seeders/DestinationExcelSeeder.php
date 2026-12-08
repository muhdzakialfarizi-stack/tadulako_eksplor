<?php

namespace Database\Seeders;

use App\Models\Destination;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\ToArray;
use Maatwebsite\Excel\Facades\Excel;

class DestinationExcelSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('data/Dataset_Destinasi_Wisata_Sulawesi_Tengah.xlsx');

        if (! file_exists($filePath)) {
            $this->command?->warn("File Excel tidak ditemukan di {$filePath}");

            return;
        }

        $sheets = Excel::toArray(new class implements ToArray
        {
            public function array(array $array): void {}
        }, $filePath);

        // Sheet 0: Destinasi (285 rows + header), Sheet 2: Dataset_Gunung (7 rows + header)
        $destinasiRows = $sheets[0] ?? [];
        $gunungRows = $sheets[2] ?? [];

        $mountainMetadata = $this->parseMountainSheet($gunungRows);
        $partnerIds = User::query()->where('role', 'partner')->pluck('id')->all();
        $mainPartnerId = $partnerIds[0] ?? null;

        $featuredSlugs = [
            'danau-paisupok-desa-wisata-luk-panenteng',
            'gunung-nokilalaki',
            'gunung-rorekati-mbu',
            'gunung-gawalise',
            'gunung-colo',
            'gunung-fuyul-sojol',
            'pantai-tanjung-karang',
            'taman-nasional-lore-lindu',
            'pulau-sombori',
            'kepulauan-togean',
            'danau-poso',
            'air-terjun-saluopa',
        ];

        $regencyCenters = $this->regencyCenters();
        $paluAirportLat = -0.9185;
        $paluAirportLng = 119.9095;

        // Skip header row
        $rows = array_slice($destinasiRows, 1);
        $usedSlugs = [];

        foreach ($rows as $index => $row) {
            $externalCode = trim((string) ($row[0] ?? ''));
            $name = trim((string) ($row[1] ?? ''));
            $rawRegency = trim((string) ($row[2] ?? 'Kota Palu'));
            $rawCategory = trim((string) ($row[3] ?? 'Alam'));

            if ($name === '') {
                continue;
            }

            $normalizedRegency = $this->normalizeRegency($rawRegency);
            $mountainKey = Str::lower($name);
            $mountainInfo = $mountainMetadata[$mountainKey] ?? null;
            $isMountain = $mountainInfo !== null
                || Str::contains($mountainKey, 'gunung')
                || Str::contains(Str::lower($rawCategory), 'gunung');

            if ($mountainKey === 'gunung sojol') {
                $name = 'Gunung Fuyul Sojol';
            }

            $category = $this->normalizeCategory($name, $rawCategory, $isMountain);

            $center = $regencyCenters[$normalizedRegency] ?? $regencyCenters['Kota Palu'];
            $seedHash = crc32($externalCode.'-'.$name);
            $latOffset = (($seedHash % 200) - 100) / 1000.0; // ~ +/- 0.1 deg
            $lngOffset = (((int) ($seedHash / 200) % 200) - 100) / 1000.0;

            $lat = is_numeric($row[4] ?? null) ? (float) $row[4] : round($center[0] + $latOffset, 6);
            $lng = is_numeric($row[5] ?? null) ? (float) $row[5] : round($center[1] + $lngOffset, 6);

            $distanceFromPalu = $this->haversineKm($paluAirportLat, $paluAirportLng, $lat, $lng);

            $baseSlug = Str::slug($name);
            $slug = $baseSlug;
            $suffix = 2;
            while (isset($usedSlugs[$slug])) {
                $slug = $baseSlug.'-'.$suffix++;
            }
            $usedSlugs[$slug] = true;

            $rawPrice = $row[6] ?? null;
            $ticketPrice = is_numeric($rawPrice) && (int) $rawPrice > 0
                ? (int) $rawPrice
                : $this->defaultTicketPrice($category, $seedHash);

            $hasOnsiteLodging = $isMountain
                ? true
                : (($seedHash % 100) < 35 || Str::contains(Str::lower($name), ['danau', 'pulau', 'tanjung', 'desa wisata', 'resort', 'togean', 'sombori']));

            $mountainStatus = null;
            $elevationMdpl = null;
            if ($isMountain) {
                $elevationMdpl = $mountainInfo['elevation'] ?? match (true) {
                    Str::contains($mountainKey, 'sojol') => 3030,
                    Str::contains($mountainKey, 'dako') => 2260,
                    Str::contains($mountainKey, 'pogogul') => 2050,
                    default => 2100,
                };
                $mountainStatus = match (true) {
                    Str::contains($mountainKey, 'colo') => 'caution',
                    Str::contains($mountainKey, 'dako') => 'closed',
                    default => 'open',
                };
            }

            $partnerId = null;
            if ($mainPartnerId && ($index < 18 || $isMountain || in_array($slug, $featuredSlugs, true))) {
                $partnerId = $mainPartnerId;
            } elseif (! empty($partnerIds)) {
                $partnerId = $partnerIds[$index % count($partnerIds)];
            }

            $facilities = $this->buildFacilities($category, $hasOnsiteLodging, $isMountain);

            Destination::updateOrCreate(
                ['slug' => $slug],
                [
                    'partner_id' => $partnerId,
                    'external_code' => $mountainInfo['external_code'] ?? ($externalCode !== '' ? $externalCode : sprintf('DTW-%03d', $index + 1)),
                    'name' => $name,
                    'regency' => $normalizedRegency,
                    'category' => $category,
                    'description' => $this->buildDescription($name, $normalizedRegency, $category, $isMountain, $elevationMdpl),
                    'address_detail' => trim((string) ($row[7] ?? '')) ?: "Kawasan Wisata {$name}, Kabupaten/Kota {$normalizedRegency}, Sulawesi Tengah",
                    'facilities' => $facilities,
                    'latitude' => $lat,
                    'longitude' => $lng,
                    'ticket_price' => $ticketPrice,
                    'daily_quota' => 100,
                    'is_mountain' => $isMountain,
                    'mountain_status' => $mountainStatus,
                    'elevation_mdpl' => $elevationMdpl,
                    'requires_simaksi' => $isMountain,
                    'has_onsite_lodging' => $hasOnsiteLodging,
                    'onsite_lodging_info' => $hasOnsiteLodging ? $this->buildOnsiteLodgingInfo($name, $category, $normalizedRegency, $isMountain) : null,
                    'distance_from_palu_km' => round($distanceFromPalu, 2),
                    'image_url' => $this->pickImage($category, $index, $slug),
                    'source_document' => trim((string) ($row[9] ?? 'RPJMD Provinsi Sulawesi Tengah 2025–2029')),
                    'source_url' => trim((string) ($row[10] ?? '')),
                    'is_active' => true,
                ]
            );
        }
    }

    private function parseMountainSheet(array $gunungRows): array
    {
        $result = [];
        foreach (array_slice($gunungRows, 1) as $row) {
            $name = trim((string) ($row[0] ?? ''));
            if ($name === '') {
                continue;
            }
            $elevStr = (string) ($row[3] ?? '');
            preg_match('/\d+/', $elevStr, $matches);
            $elevation = isset($matches[0]) ? (int) $matches[0] : null;

            $result[Str::lower($name)] = [
                'external_code' => trim((string) ($row[7] ?? '')) ?: null,
                'elevation' => $elevation,
                'notes' => trim((string) ($row[6] ?? '')),
            ];
        }

        return $result;
    }

    private function normalizeRegency(string $raw): string
    {
        if (Str::contains($raw, 'Palu')) {
            return Str::contains($raw, '/') ? 'Kota Palu' : 'Kota Palu';
        }
        if (Str::contains($raw, 'Donggala / Parigi')) {
            return 'Donggala';
        }

        return $raw;
    }

    private function normalizeCategory(string $name, string $rawCategory, bool $isMountain): string
    {
        $n = Str::lower($name);
        $c = Str::lower($rawCategory);

        if ($isMountain) {
            return 'Gunung';
        }
        if (Str::contains($n, ['danau', 'rano'])) {
            return 'Danau';
        }
        if (Str::contains($n, ['air terjun', 'saluopa', 'waterfall'])) {
            return 'Air Terjun';
        }
        if (Str::contains($n, ['pantai', 'tanjung', 'teluk']) || Str::contains($c, 'pantai')) {
            return 'Pantai';
        }
        if (Str::contains($c, 'bahari') || Str::contains($n, ['pulau', 'togean', 'sombori', 'selat', 'karang', 'laut'])) {
            return 'Bahari';
        }
        if (Str::contains($c, ['budaya', 'sejarah', 'desa wisata']) || Str::contains($n, ['desa wisata', 'benteng', 'megalit', 'museum', 'adat', 'souraja'])) {
            return 'Budaya';
        }
        if (Str::contains($c, 'alam') || Str::contains($n, ['gua', 'goa', 'lembah', 'taman nasional', 'hutan', 'mata air'])) {
            return 'Alam';
        }

        return 'Rekreasi';
    }

    private function defaultTicketPrice(string $category, int $seedHash): int
    {
        $ranges = [
            'Bahari' => [20000, 25000, 35000, 50000, 75000],
            'Pantai' => [10000, 15000, 20000, 25000],
            'Gunung' => [25000, 35000, 50000, 75000],
            'Danau' => [15000, 20000, 25000, 35000],
            'Air Terjun' => [10000, 15000, 20000, 25000],
            'Budaya' => [10000, 15000, 20000, 30000],
            'Alam' => [15000, 20000, 25000, 35000],
            'Rekreasi' => [10000, 15000, 20000, 25000],
        ];
        $pool = $ranges[$category] ?? [15000, 20000, 25000];

        return $pool[$seedHash % count($pool)];
    }

    private function buildFacilities(string $category, bool $hasOnsite, bool $isMountain): array
    {
        $base = ['Area Parkir', 'Toilet Umum', 'Pusat Informasi', 'Spot Foto'];
        if ($category === 'Pantai' || $category === 'Bahari') {
            $base = array_merge($base, ['Gazebo Pantai', 'Penyewaan Alat Snorkeling', 'Dermaga Perahu']);
        } elseif ($isMountain) {
            $base = ['Pos Pendakian & Registrasi SIMAKSI', 'Basecamp Pendaki', 'Peta Jalur Evakuasi', 'Sumber Air Bersih'];
        } elseif ($category === 'Budaya') {
            $base = array_merge($base, ['Pemandu Lokal', 'Galeri Kerajinan Tenun', 'Mushola']);
        } else {
            $base = array_merge($base, ['Gazebo Istirahat', 'Warung Kuliner Lokal', 'Mushola']);
        }

        if ($hasOnsite) {
            $base[] = $isMountain ? 'Camping Ground Resmi' : 'Penginapan On-Site';
        }

        return array_values(array_unique($base));
    }

    private function buildOnsiteLodgingInfo(string $name, string $category, string $regency, bool $isMountain): array
    {
        if ($isMountain) {
            return [
                'name' => "Basecamp & Camping Ground {$name}",
                'types' => ['Camping Ground Resmi', 'Pondok Pendaki / Shelter'],
                'price_range' => 'Rp 50.000 – Rp 150.000 / malam',
                'facilities' => ['Tapak Tenda', 'Dapur Umum Basecamp', 'Loker Titip Barang', 'Air Bersih'],
                'contact' => '+62 812-4500-7788',
            ];
        }

        if ($category === 'Bahari' || $category === 'Pantai') {
            return [
                'name' => "Cottage & Bungalow {$name}",
                'types' => ['Cottage Tepi Pantai', 'Eco-Bungalow', 'Glamping Bahari'],
                'price_range' => 'Rp 250.000 – Rp 750.000 / malam',
                'facilities' => ['Sarapan Lokal', 'Akses Dermaga', 'Kipas/AC', 'Kamar Mandi Dalam'],
                'contact' => '+62 813-4120-8899',
            ];
        }

        return [
            'name' => "Homestay & Camping Area {$name}",
            'types' => ['Homestay Pengelola', 'Camping Ground', 'Gazebo Inap'],
            'price_range' => 'Rp 150.000 – Rp 400.000 / malam',
            'facilities' => ['Sarapan Pagi', 'Parkir Aman 24 Jam', 'Api Unggun', 'Pemandu Lokal'],
            'contact' => "+62 821-9012-3344 ({$regency})",
        ];
    }

    private function buildDescription(string $name, string $regency, string $category, bool $isMountain, ?int $elevation): string
    {
        if ($isMountain) {
            $elevText = $elevation ? " dengan ketinggian sekitar {$elevation} mdpl" : '';

            return "{$name} merupakan destinasi wisata gunung dan pendakian unggulan di wilayah {$regency}, Sulawesi Tengah{$elevText}. Pengunjung wajib mematuhi regulasi SIMAKSI, menjaga kelestarian kawasan konservasi, dan memantau status jalur sebelum memulai pendakian.";
        }

        return "{$name} adalah salah satu daya tarik wisata kategori {$category} yang terletak di {$regency}, Provinsi Sulawesi Tengah. Destinasi ini menawarkan pengalaman alam dan budaya autentik Bumi Tadulako lengkap dengan kuota kunjungan harian terkendali dan dukungan informasi akses transportasi serta penginapan sekitar.";
    }

    private function pickImage(string $category, int $index, ?string $slug = null): string
    {
        $customImages = [
            'gunung-colo' => '/images/destinations/gunung-colo.jpg',
            'gunung-dako' => '/images/destinations/gunung-dako.jpg',
            'gunung-gawalise' => '/images/destinations/gunung-gawalise.jpg',
            'gunung-pogogul' => '/images/destinations/gunung-pogogul.jpg',
            'gunung-nokilalaki' => '/images/destinations/gunung-nokilalaki.jpg',
            'gunung-rorekatimbu' => '/images/destinations/gunung-rorekatimbu.jpg',
            'gunung-fuyul-sojol' => '/images/destinations/gunung-fuyul-sojol.jpg',
            'air-panas-bora' => '/images/destinations/air-panas-bora.jpg',
            'air-terjun-kolasi' => '/images/destinations/air-terjun-kolasi.webp',
        ];

        if ($slug !== null && isset($customImages[$slug])) {
            return $customImages[$slug];
        }
        $catalog = [
            'Bahari' => [
                'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80',
            ],
            'Pantai' => [
                'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=900&q=80',
            ],
            'Gunung' => [
                'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=900&q=80',
            ],
            'Danau' => [
                'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
            ],
            'Air Terjun' => [
                'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80',
            ],
            'Budaya' => [
                'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
            ],
            'Alam' => [
                'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80',
                'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80',
            ],
            'Rekreasi' => [
                'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
            ],
        ];

        $list = $catalog[$category] ?? $catalog['Alam'];

        return $list[$index % count($list)];
    }

    private function regencyCenters(): array
    {
        return [
            'Kota Palu' => [-0.8917, 119.8707],
            'Sigi' => [-1.3850, 119.9650],
            'Donggala' => [-0.6780, 119.7440],
            'Parigi Moutong' => [-0.8150, 120.1750],
            'Poso' => [-1.3959, 120.7524],
            'Tojo Una-Una' => [-0.8550, 121.5850],
            'Banggai' => [-0.9492, 122.7875],
            'Banggai Kepulauan' => [-1.3500, 123.3100],
            'Banggai Laut' => [-1.5950, 123.4950],
            'Morowali' => [-2.4550, 121.9550],
            'Morowali Utara' => [-1.9850, 121.3350],
            'Tolitoli' => [1.0380, 120.8180],
            'Buol' => [1.1680, 121.4380],
        ];
    }

    private function haversineKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $earthRadius = 6371;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        return 2 * $earthRadius * asin(sqrt($a));
    }
}
