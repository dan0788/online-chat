<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    // Añade esta línea:
    protected $fillable = ['name', 'slug'];

    /**
     * Relación: Una sala tiene muchos mensajes.
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
