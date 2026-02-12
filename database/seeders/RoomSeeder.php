<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Room;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RoomSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (!Room::where('name', 'Sala principal')->exists()) {
        Room::create([
            'name' => 'Sala principal',
            'slug' => \Illuminate\Support\Str::slug('Sala principal'),
        ]);
    }
    }
}
