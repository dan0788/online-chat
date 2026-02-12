<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Events\ChatMessage;

class SendTestMessage extends Command
{
    // Cómo llamarás al comando: php artisan chat:send "hola"
    protected $signature = 'chat:send {message}';
    protected $description = 'Envía un mensaje al websocket desde la terminal';

    public function handle()
    {
        $message = $this->argument('message');
        
        $this->info("Enviando: $message...");
        
        // Disparamos el evento
        broadcast(new ChatMessage($message));

        $this->info("¡Mensaje enviado al canal 'chat-channel'!");
    }
}