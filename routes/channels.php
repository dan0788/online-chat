<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;
/* 
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
}); */

Broadcast::channel('presence-lobby', function ($user = null) {

    $name = session('nickname');

    if ($name) {
        return [
            'id' => session()->getId(), 
            'name' => $name
        ];
    }
    
    // Si no hay nombre en la sesión, devolvemos un ID genérico para que no de 403
    return ['id' => 'guest-' . str()->random(5), 'name' => 'Invitado'];
});