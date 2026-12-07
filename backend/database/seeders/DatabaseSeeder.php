<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Setting;
use App\Models\Topping;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Admin & Customer Users
        User::updateOrCreate(
            ['email' => 'admin@nialkitchen.com'],
            [
                'name' => 'Admin NIAL KITCHEN',
                'password' => Hash::make('admin12345'),
                'phone' => '088989815771',
                'role' => 'admin',
            ]
        );

        // 2. Main Product
        Product::updateOrCreate(
            ['slug' => 'pie-buah-renyah-segar'],
            [
                'name' => 'Pie Buah NIAL KITCHEN',
                'description' => 'Pie buah NIAL KITCHEN merupakan camilan homemade yang memadukan tekstur kulit pie yang gurih dan renyah dengan vla lembut yang lumer, serta potongan buah segar pilihan di atasnya. Dibuat secara homemade dengan penuh perhatian untuk menghadirkan camilan manis yang segar dan nikmat di setiap kesempatan.',
                'price' => 3000,
                'image' => '/images/piebuah2.jpeg',
                'daily_capacity' => 100,
                'is_active' => true,
            ]
        );

        // 3. Toppings (Anggur, Kiwi, Nanas, Strawberry)
        $toppings = [
            [
                'name' => 'Potongan Buah Anggur',
                'slug' => 'anggur',
                'description' => 'Rasakan sensasi segar dari potongan buah anggur dengan rasa manis khas yang berpadu sempurna dengan vla lembut dan kulit pie renyah.',
                'taste_notes' => 'Manis segar khas anggur segar pilihan',
                'image' => '/images/anggur.png',
                'sort_order' => 1,
            ],
            [
                'name' => 'Potongan Buah Kiwi',
                'slug' => 'kiwi',
                'description' => 'Pilihan kiwi memberikan sentuhan rasa segar dengan perpaduan manis dan sedikit asam yang membuat setiap gigitan pie buah terasa semakin istimewa.',
                'taste_notes' => 'Segar tropis dengan rasa manis asam yang seimbang',
                'image' => '/images/kiwi.jpg',
                'sort_order' => 2,
            ],
            [
                'name' => 'Potongan Buah Nanas',
                'slug' => 'nanas',
                'description' => 'Potongan nanas menghadirkan rasa buah yang segar dan manis dengan sentuhan sedikit asam, cocok untuk melengkapi kelembutan vla.',
                'taste_notes' => 'Segar berair dengan rasa manis asam alami',
                'image' => '/images/nanas.jpg',
                'sort_order' => 3,
            ],
            [
                'name' => 'Potongan Buah Strawberry',
                'slug' => 'strawberry',
                'description' => 'Strawberry memberikan sentuhan rasa manis dan sedikit asam dengan tampilan merah yang cantik. Pembeli dapat memilih strawberry sebagai salah satu topping pengganti.',
                'taste_notes' => 'Manis aromatik dengan keasaman lembut yang memikat',
                'image' => '/images/strawberry.jpg',
                'sort_order' => 4,
            ],
        ];

        foreach ($toppings as $topping) {
            Topping::updateOrCreate(['slug' => $topping['slug']], $topping);
        }

        // 4. Default Store Settings
        $settings = [
            'store_name' => 'NIAL KITCHEN',
            'store_tagline' => 'Manisnya Buah Segar dalam Setiap Gigitan!',
            'store_description' => 'Pie buah homemade dengan kulit renyah, vla lembut, dan buah segar pilihan. Hadirkan camilan manis yang membuat setiap momen semakin istimewa.',
            'store_address' => 'Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Kecamatan Blimbing, Kota Malang, Jawa Timur',
            'store_whatsapp' => '+62 889-8981-5771',
            'store_tiktok' => 'Nial Kitchen',
            'store_instagram' => 'NIAL KITCHEN',
            'bca_bank_name' => 'BCA',
            'bca_account_number' => '3310782920',
            'bca_account_name' => 'NIAL KITCHEN',
            'default_delivery_fee' => '0',
            'daily_production_capacity' => '100',
            'min_order_lead_days' => '1',
        ];

        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value, 'group' => 'store']);
        }
    }
}
