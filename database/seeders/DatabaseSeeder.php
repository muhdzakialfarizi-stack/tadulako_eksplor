<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminPassword = Hash::make('AdminTadulako2026!');
        $participantPassword = Hash::make('password');

        User::updateOrCreate(
            ['email' => 'admin@tadulakoeksplor.id'],
            [
                'name' => 'Super Admin Tadulako',
                'password' => $adminPassword,
                'phone' => '0811-4500-0001',
                'origin_province' => 'Sulawesi Tengah',
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'mitra@tadulakoeksplor.id'],
            [
                'name' => 'Mitra Pengelola Utama',
                'password' => $participantPassword,
                'phone' => '0812-4500-0002',
                'origin_province' => 'Sulawesi Tengah',
                'role' => 'partner',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'mitra.banggai@tadulakoeksplor.id'],
            [
                'name' => 'Mitra Wisata Banggai & Togean',
                'password' => $participantPassword,
                'phone' => '0812-4500-0003',
                'origin_province' => 'Sulawesi Tengah',
                'role' => 'partner',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'wisatawan@tadulakoeksplor.id'],
            [
                'name' => 'Raka Pratama (Wisatawan)',
                'password' => $participantPassword,
                'phone' => '0813-8899-1122',
                'origin_province' => 'DKI Jakarta',
                'role' => 'tourist',
                'email_verified_at' => now(),
            ]
        );

        $this->call([
            DestinationExcelSeeder::class,
            VehicleRecommendationSeeder::class,
            AccommodationSeeder::class,
            BigDataDummyTransactionSeeder::class,
        ]);
    }
}
