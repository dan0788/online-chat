<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RoomCreated implements \Illuminate\Contracts\Broadcasting\ShouldBroadcast
{
    use \Illuminate\Foundation\Events\Dispatchable, \Illuminate\Broadcasting\InteractsWithSockets, \Illuminate\Queue\SerializesModels;

    public $room;

    public function __construct($room) {
        $this->room = $room;
    }

    public function broadcastOn() {
        return new \Illuminate\Broadcasting\Channel('lobby');
    }

    public function broadcastAs() {
        return 'RoomCreated';
    }
}