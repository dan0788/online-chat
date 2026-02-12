<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\Message;
use App\Events\ChatMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    /**
     * Guarda un mensaje en la base de datos y lo transmite por WebSockets.
     */
    public function store(Request $request, Room $room)
    {
        // 1. Validamos que el mensaje no esté vacío
        $request->validate([
            'content' => 'required|string',
            'nickname' => 'required|string',
        ]);

        // 2. Creamos el registro en la base de datos vinculado a la sala y al usuario
        $message = $room->messages()->create([
            'content' => $request->content,
            'nickname' => session('nickname', 'Anónimo'), // Recupera de la sesión
            'room_id' => $room->id
        ]);

        // 3. Cargamos la relación del usuario para que el frontend sepa quién lo envió
        

        // 4. Disparamos el evento de WebSocket
        // Usamos broadcast(...)->toOthers() para que el emisor no reciba su propio mensaje duplicado
        broadcast(new \App\Events\ChatMessage($message, $room->id))->toOthers();

        // 5. Retornamos hacia atrás. Inertia recargará automáticamente los props en el Dashboard
        return back();
    }
}