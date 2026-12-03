import React, { useState, useEffect, useRef } from 'react';
import api from '../lib/api'; // Sesuaikan arah folder ke file api.js Anda

const ChatKonsultasi = ({ konsultasiId, isUserAdmin = false }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    // 1. Fungsi mengambil riwayat chat
    const fetchChat = async () => {
        try {
            const response = await api.get(`/konsultasi/${konsultasiId}/chat`);
            setMessages(response.data);
        } catch (error) {
            console.error("Gagal memuat chat", error);
        }
    };

    // Auto-scroll ke pesan paling bawah
    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (konsultasiId) {
            fetchChat();
            // Polling otomatis setiap 5 detik agar pesan baru masuk tanpa refresh
            const interval = setInterval(fetchChat, 5000);
            return () => clearInterval(interval);
        }
    }, [konsultasiId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // 2. Fungsi mengirim pesan baru
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setLoading(true);
        try {
            const pengirim = isUserAdmin ? 'admin' : 'user';
            await api.post(`/konsultasi/${konsultasiId}/chat`, {
                pengirim: pengirim,
                isi_pesan: newMessage
            });

            setNewMessage('');
            fetchChat(); // Segarkan chat setelah kirim
        } catch (error) {
            console.error("Gagal mengirim pesan", error);
            alert("Gagal mengirim pesan, coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[450px] border border-gray-200 rounded-xl bg-slate-50 overflow-hidden shadow-inner">
            {/* Header Mini */}
            <div className="bg-white px-4 py-2 border-b text-xs font-semibold text-gray-500 flex justify-between items-center">
                <span>Mode: Riwayat Konsultasi</span>
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            </div>

            {/* Area Pesan */}
            <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-10">
                        Belum ada percakapan lanjutan. Silakan ketik pesan di bawah.
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMyMessage = (isUserAdmin && msg.pengirim === 'admin') || (!isUserAdmin && msg.pengirim === 'user');
                        return (
                            <div key={msg.id} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl shadow-sm text-sm ${
                                    isMyMessage 
                                    ? 'bg-blue-600 text-white rounded-tr-none' 
                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                }`}>
                                    <p className="whitespace-pre-line leading-relaxed">{msg.isi_pesan}</p>
                                    <span className={`text-[9px] block text-right mt-1 opacity-70`}>
                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex gap-2 items-center">
                <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Tulis balasan di sini..." 
                    className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                    disabled={loading}
                />
                <button 
                    type="submit" 
                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded-full hover:bg-blue-700 active:scale-95 transition-all font-medium disabled:opacity-50"
                    disabled={loading || !newMessage.trim()}
                >
                    {loading ? '...' : 'Kirim'}
                </button>
            </form>
        </div>
    );
};

export default ChatKonsultasi;