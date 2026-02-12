<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class RoomController extends Controller
{
    // Listar salas
    public function index() {
        return Inertia::render('Rooms/Index', [
            'rooms' => Room::all()
        ]);
    }

    // Crear sala
    public function store(Request $request) {
        $validated = $request->validate(['name' => 'required|string|max:255']);
        $room = Room::create([
        'name' => $validated['name'],
        'slug' => \Illuminate\Support\Str::slug($validated['name'] . '-' . uniqid())
    ]);

        broadcast(new \App\Events\RoomCreated($room))->toOthers();

        return back();
    }

    // Eliminar sala
    public function destroy(Room $room) {
        if ($room->name === 'Sala principal') {
        return back()->with('error', 'La Sala principal no puede ser eliminada.');
    }

        $roomId = $room->id;
    $room->delete();

        // Al usar broadcast aquí, todos los usuarios verán desaparecer la sala en tiempo real
        broadcast(new \App\Events\RoomDeleted($roomId))->toOthers();

        return back();
    }

    // Entrar a una sala específica
    public function show(Room $room) {
        return Inertia::render('Rooms/Show', [
            'room' => $room,
            'messages' => $room->messages()->with('user')->get()
        ]);
    }

    public function join(Request $request) {
    $request->validate(['nickname' => 'required|string']);
    
    /* if (!$request->session()->isStarted()) {
        $request->session()->start();
    } */

    //$request->session()->put('nickname', $request->nickname);
    session(['nickname' => $request->nickname]);
    $request->session()->save();

    //return back()->withCookie(cookie('laravel_session', $request->session()->getId(), 120));
    return redirect()->route('dashboard');
}
}
