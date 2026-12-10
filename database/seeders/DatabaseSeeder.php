<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::firstOrNew([
            'email' => 'admin@javamifi.com',
        ]);

        $admin->forceFill([
            'name' => 'Admin JavaMifi',
            'password' => 'password',
            'email_verified_at' => now(),
            'is_admin' => true,
        ])->save();

        $this->call(ProductSeeder::class);
        $this->call(ArticleSeeder::class);
    }
}
