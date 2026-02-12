<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use App\Models\Message;

class ChatMessage implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $message;
public $roomId;

    public function __construct(Message $message, $roomId)
    {
        // Al pasar el modelo Message, Laravel lo convierte automáticamente a JSON
        // Incluyendo las relaciones cargadas (como 'user')
        $this->message = $message;
        $this->roomId = $roomId;
    }

    // Definimos el canal como "público" para esta prueba inicial
    public function broadcastOn(): array
    {
        return [
            new Channel('chat-room.' . $this->roomId),
        ];
    }

    public function broadcastAs(): string
{
    return 'ChatMessage';
}
}