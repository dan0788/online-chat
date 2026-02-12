import React, { useState } from 'react';
import { useForm, Link } from '@inertiajs/react';

export default function Index({ rooms }) {
    const { data, setData, post, delete: destroy } = useForm({ name: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('rooms.store'), { onSuccess: () => setData('name', '') });
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold">Salas de Chat</h1>
            
            {/* Formulario para crear salas */}
            <form onSubmit={submit} className="my-4">
                <input 
                    value={data.name} 
                    onChange={e => setData('name', e.target.value)}
                    placeholder="Nombre de la sala"
                    className="border p-2 mr-2"
                />
                <button type="submit" className="bg-blue-500 text-white p-2">Crear Sala</button>
            </form>

            {/* Listado de salas */}
            <ul>
                {rooms.map(room => (
                    <li key={room.id} className="flex justify-between w-64 mb-2 border-b">
                        <Link href={route('rooms.show', room.slug)} className="text-blue-600">
                            {room.name}
                        </Link>
                        <button onClick={() => destroy(route('rooms.destroy', room.id))} className="text-red-500">
                            Eliminar
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}