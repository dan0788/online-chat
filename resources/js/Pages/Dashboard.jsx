import React, { useEffect, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';

export default function Dashboard({ auth, rooms: initialRooms }) {
    const [activeRoom, setActiveRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [nickname, setNickname] = useState(null);
    const [tempName, setTempName] = useState('');
    const [rooms, setRooms] = useState(initialRooms);
    const [onlineUsers, setOnlineUsers] = useState([]);

    const { data, setData, post, processing, reset } = useForm({
        content: '',
    });

    const roomForm = useForm({ name: '' });

    const handleJoin = (e) => {
        e.preventDefault();
        if (tempName.trim()) {
            router.post(route('chat.join'), {
                nickname: tempName.trim()
            }, {
                onSuccess: () => {
                    setNickname(tempName.trim());
                },
                onError: (errors) => {
                    console.error("Error al unirse:", errors);
                }
            });
        }
    };

    // Dashboard.jsx

    useEffect(() => {
        if (!nickname) return;

        //if (nickname && window.Echo) {
            console.log("Cookie actual:", document.cookie);

            const channel = window.Echo.join('presence-lobby')
                .here((users) => {
                    console.log("Usuarios ya presentes:", users);
                    setOnlineUsers(users);
                })
                .joining((user) => {
                    console.log("Alguien se unió:", user);
                    setOnlineUsers((prev) => [...prev, user]);
                })
                .leaving((user) => {
                    console.log("Alguien se fue:", user);
                    setOnlineUsers((prev) => prev.filter(u => u.id !== user.id));
                })
                .error((error) => {
                    console.error("Error en el canal de presencia:", error);
                });

            return () => window.Echo.leave('presence-lobby');
        //}
    }, [nickname]);

    useEffect(() => {
        setRooms(initialRooms);
    }, [initialRooms]);

    // Selección automática al entrar
    useEffect(() => {
        if (nickname && !activeRoom && initialRooms.length > 0) {
            const main = initialRooms.find(r => r.name === 'Sala principal') || initialRooms[0];
            setActiveRoom(main);
            setMessages(main.messages || []);
        }
    }, [nickname, initialRooms]);

    // Sincronizar mensajes cuando cambian los props (para ver tus propios mensajes)
    useEffect(() => {
        if (activeRoom) {
            const currentRoom = initialRooms.find(r => r.id === activeRoom.id);
            if (currentRoom) {
                setMessages(currentRoom.messages || []);
            }
        }
    }, [initialRooms]);

    // Escuchar WebSockets (para ver mensajes de otros)
    // --- EFECTO 1: LOBBY (Siempre activo para salas) ---
    useEffect(() => {
        if (window.Echo) {
            const lobbyChannel = window.Echo.channel('lobby')
                .listen('.RoomCreated', (e) => {
                    // Esto solo se ejecuta en las pestañas de los DEMÁS
                    setRooms((prev) => {
                        if (prev.find(r => r.id === e.room.id)) return prev;
                        return [...prev, e.room];
                    });
                })
                .listen('.RoomDeleted', (e) => {
                    setRooms((prev) => prev.filter(r => r.id !== e.roomId));
                });

            return () => window.Echo.leave('lobby');
        }
    }, []);

    // --- EFECTO 2: CHAT (Cambia según la sala activa) ---
    useEffect(() => {
        if (activeRoom && window.Echo && nickname) {
            const chatChannel = `chat-room.${activeRoom.id}`;

            window.Echo.channel(chatChannel)
                .listen('.ChatMessage', (e) => {
                    // Solo si el mensaje no es mío lo agrego manualmente
                    if (e.message.nickname !== nickname) {
                        setMessages((prev) => [...prev, e.message]);
                    }
                });

            return () => window.Echo.leave(chatChannel);
        }
    }, [activeRoom, nickname]);

    const selectRoom = (room) => {
        setActiveRoom(room);
        setMessages(room.messages || []);
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (data.content.trim() === '' || !activeRoom) return;

        router.post(`/rooms/${activeRoom.id}/messages`, {
            content: data.content,
            nickname: nickname // Enviamos el alias
        }, {
            onSuccess: () => {
                reset('content');
                // Al terminar con éxito, Inertia actualiza 'initialRooms' 
                // y tu useEffect de mensajes hará el resto.
            },
            preserveScroll: true,
            preserveState: true,
        });
    };

    const createRoom = (e) => {
        e.preventDefault();
        roomForm.post(route('rooms.store'), {
            onSuccess: () => roomForm.reset(),
            preserveScroll: true,
        });
    };

    const deleteRoom = (id) => {
        if (confirm('¿Estás seguro de eliminar esta sala?')) {
            router.delete(route('rooms.destroy', id), {
                onSuccess: () => {
                    const mainRoom = initialRooms.find(r => r.name === 'Sala principal');
                    if (mainRoom) {
                        setActiveRoom(mainRoom);
                        setMessages(mainRoom.messages || []);
                    }
                },
                preserveScroll: true,
            });
        }
    };

    // --- VISTA DE LOGIN ---
    if (!nickname) {
        return (
            <div className="h-screen w-full bg-[#2D4F1E] flex items-center justify-center p-4">
                <Head title="Identifícate - EcoChat" />
                <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md text-center">
                    <h2 className="text-3xl font-bold text-[#2D4F1E] mb-2">¡Bienvenido!</h2>
                    <p className="text-gray-500 mb-6 italic">Introduce un alias para esta pestaña</p>
                    <form onSubmit={handleJoin}>
                        <input
                            type="text"
                            value={tempName}
                            onChange={e => setTempName(e.target.value)}
                            className="w-full border-[#C2C2A3] rounded-full mb-4 px-6 py-3 focus:ring-[#4A7856] outline-none text-center"
                            placeholder="Ej. Daniel_Eco"
                            maxLength={20}
                            autoFocus
                        />
                        <button type="submit" className="w-full bg-[#4A7856] text-white py-3 rounded-full font-bold hover:bg-[#3E662E] transition-all">
                            Entrar al Chat
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- VISTA DEL DASHBOARD ---
    return (
        <div className="flex h-screen bg-[#F5F5F0] text-[#2D3436]">
            <Head title={`EcoChat - ${activeRoom?.name}`} />

            {/* Sidebar */}
            <aside className="w-80 bg-[#2D4F1E] text-[#F5F5F0] flex flex-col shadow-xl">
                <div className="p-6 border-b border-[#3E662E]">
                    <h2 className="text-xl font-bold tracking-tight">EcoChat</h2>
                    <p className="text-xs text-[#A8C69F] mt-1 italic">Sesión actual: {nickname}</p>
                </div>

                <form onSubmit={createRoom} className="p-4">
                    <div className="flex bg-[#3E662E] rounded-lg border border-[#4A7856]">
                        <input
                            type="text"
                            value={roomForm.data.name}
                            onChange={e => roomForm.setData('name', e.target.value)}
                            placeholder="Nueva sala..."
                            className="bg-transparent border-none text-xs focus:ring-0 placeholder-[#A8C69F] flex-1 px-3 py-2"
                        />
                        <button type="submit" className="px-3 text-white hover:bg-[#4A7856]">+</button>
                    </div>
                </form>

                <nav className="flex-1 overflow-y-auto p-4 space-y-2 pt-0">
                    {rooms.map((room) => (
                        <div key={room.id} className="group flex items-center gap-2">
                            <button
                                onClick={() => selectRoom(room)}
                                className={`flex-1 text-left px-4 py-3 rounded-lg transition-all ${activeRoom?.id === room.id ? 'bg-[#3E662E] text-white shadow-inner' : 'hover:bg-[#3E662E]/50 text-[#D1E2C4]'
                                    }`}
                            >
                                # {room.name}
                            </button>
                            {room.name !== 'Sala principal' && (
                                <button onClick={() => deleteRoom(room.id)} className="opacity-0 group-hover:opacity-100 p-2 text-red-300 hover:text-red-500">✕</button>
                            )}
                        </div>
                    ))}
                </nav>

                <nav className="flex-1 overflow-y-auto p-4 space-y-2 pt-0">
                    {/* Sección de Usuarios Conectados en el Sidebar */}
                    <div className="mt-auto p-4 border-t border-[#3E662E]">
                        <h3 className="text-[10px] font-bold text-[#A8C69F] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full shadow-[0_0_8px_rgba(74,222,128,0.5)]"></span>
                            En línea ({onlineUsers.length})
                        </h3>

                        <div className="space-y-3 max-h-40 overflow-y-auto custom-scrollbar">
                            {onlineUsers.map((user) => (
                                <div key={user.id} className="flex items-center gap-3 group">
                                    <div className="w-7 h-7 bg-[#4A7856] rounded-full flex items-center justify-center text-[10px] font-bold border border-[#A8C69F]/30 text-white uppercase">
                                        {user.name ? user.name.charAt(0) : '?'}
                                    </div>
                                    <span className="text-xs text-[#D1E2C4] truncate font-medium">
                                        {user.name}
                                        {user.name === nickname && <span className="ml-2 text-[9px] opacity-50 text-white">(tú)</span>}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </nav>

                {/* Sección de Usuarios Conectados */}


            </aside>

            {/* Main Chat */}
            <main className="flex-1 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]">
                <header className="h-16 bg-white shadow-sm flex items-center px-8 border-b">
                    <h3 className="text-lg font-semibold text-[#1B3022]">
                        Sala: <span className="text-[#4A7856]">{activeRoom?.name || 'Selecciona una sala'}</span>
                    </h3>
                </header>

                <section className="flex-1 overflow-y-auto p-8 space-y-4">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.nickname === nickname ? 'items-end' : 'items-start'}`}>
                            {/* CAMBIO AQUÍ: Usamos msg.nickname en lugar de msg.user.name */}
                            <span className="text-[10px] text-gray-500 mb-1 px-2 font-bold uppercase tracking-wider">
                                {msg.nickname || 'Anónimo'}
                            </span>
                            <div className={`max-w-md px-4 py-2 rounded-2xl shadow-sm ${msg.nickname === nickname ? 'bg-[#4A7856] text-white rounded-tr-none' : 'bg-white text-[#2D3436] border rounded-tl-none'
                                }`}>
                                <p className="text-sm">{msg.content}</p>
                                <span className="text-[9px] opacity-70 mt-1 block text-right">
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))}
                </section>

                <footer className="p-6 bg-white/50 border-t">
                    <form onSubmit={sendMessage} className="flex gap-4">
                        <input
                            type="text"
                            value={data.content}
                            onChange={e => setData('content', e.target.value)}
                            placeholder="Escribe un mensaje..."
                            className="flex-1 border-[#C2C2A3] focus:ring-[#4A7856] rounded-full px-6 py-2 outline-none"
                        />
                        <button type="submit" disabled={processing} className="bg-[#4A7856] text-white px-8 py-2 rounded-full hover:bg-[#3E662E] transition-all font-bold shadow-md">
                            Enviar
                        </button>
                    </form>
                </footer>
            </main>
        </div>
    );
}