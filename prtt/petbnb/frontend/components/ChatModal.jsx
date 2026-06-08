"use client";
import { useState, useEffect, useRef } from "react";
import { X, Send, Check, CheckCheck } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export default function ChatModal({ isOpen, onClose, targetUser }) {
  const { user: me } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    let interval;
    if (isOpen && targetUser) {
      loadMessages();
      interval = setInterval(loadMessages, 3000); // 3s polling for "real-time"
    }
    return () => clearInterval(interval);
  }, [isOpen, targetUser]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const loadMessages = async () => {
    try {
      const { data } = await api.get(`/api/messages/${targetUser.id}`);
      // Avoid unnecessary state updates if messages haven't changed
      if (JSON.stringify(data) !== JSON.stringify(messages)) {
        setMessages(data);
      }
    } catch (err) {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || loading) return;

    const content = newMsg.trim();
    setNewMsg(""); // Clear immediately for fluid feel
    
    // Optimistic update
    const tempId = Date.now();
    const optimisticMsg = {
      id: tempId,
      sender_id: me.id,
      content,
      created_at: new Date().toISOString(),
      is_optimistic: true
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      const { data } = await api.post("/api/messages", {
        receiver_id: targetUser.id,
        content,
      });
      setMessages(prev => prev.map(m => m.id === tempId ? data : m));
    } catch (err) {
      // Revert on error
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setNewMsg(content); // Restore content
    }
  };

  if (!isOpen || !targetUser) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-t-[40px] sm:rounded-[40px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col h-[90vh] sm:h-[650px] animate-in slide-in-from-bottom-12 duration-500 ease-out">
        
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md border-b border-gray-100 p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-[22px] bg-rose-500 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-rose-100 overflow-hidden">
                {targetUser.avatar ? (
                  <img src={targetUser.avatar} className="w-full h-full object-cover" alt="" />
                ) : (
                  targetUser.name?.[0]?.toUpperCase()
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg leading-tight mb-0.5 tracking-tight">{targetUser.name}</h3>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">En ligne</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-2xl bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-90"
            aria-label="Fermer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 custom-scrollbar bg-[#fdfdfd]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
              <div className="w-24 h-24 rounded-[32px] bg-white shadow-2xl flex items-center justify-center text-5xl">👋</div>
              <div className="space-y-1">
                <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Dites bonjour !</p>
                <p className="text-xs font-medium text-gray-400">Envoyez un premier message à {targetUser.name}</p>
              </div>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMe = m.sender_id === me?.id;
              const prevMsg = messages[idx - 1];
              const isSameSender = prevMsg?.sender_id === m.sender_id;
              
              return (
                <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"} ${isSameSender ? "-mt-4" : ""}`}>
                  <div className={`group relative max-w-[85%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                    <div className={`
                      px-5 py-3.5 rounded-[26px] text-sm font-medium transition-all duration-300
                      ${isMe 
                        ? "bg-gray-900 text-white rounded-br-none shadow-xl shadow-gray-200" 
                        : "bg-white border border-gray-100 text-gray-800 rounded-bl-none shadow-sm"}
                    `}>
                      {m.content}
                    </div>
                    <div className={`flex items-center gap-1.5 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                      <span className="text-[9px] font-bold text-gray-300 uppercase">
                        {new Date(m.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {isMe && (
                        m.is_optimistic ? (
                          <div className="w-2 h-2 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
                        ) : (
                          <CheckCheck className="w-3 h-3 text-rose-500" />
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={scrollRef} className="h-2" />
        </div>

        {/* Input */}
        <div className="p-6 bg-white border-t border-gray-50 z-10">
          <form onSubmit={sendMessage} className="relative flex items-center">
            <div className="flex-1 flex items-center bg-gray-50/80 border border-gray-100 rounded-[24px] px-2 py-2 focus-within:ring-4 focus-within:ring-rose-50 focus-within:bg-white focus-within:border-rose-200 transition-all duration-300 group">
              <input 
                type="text"
                placeholder="Écrivez votre message..."
                className="flex-1 bg-transparent border-none outline-none text-sm font-bold py-3 px-4 text-gray-900 placeholder:text-gray-400 placeholder:font-medium"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!newMsg.trim() || loading}
                className="bg-gray-900 hover:bg-rose-500 disabled:opacity-20 text-white rounded-2xl w-12 h-12 flex items-center justify-center transition-all duration-300 shadow-xl shadow-gray-200 active:scale-90 shrink-0"
              >
                <Send className="w-5 h-5 fill-current" />
              </button>
            </div>
          </form>
          <p className="text-[9px] text-center font-bold text-gray-300 uppercase tracking-widest mt-4">
            Messagerie sécurisée par Petbnb
          </p>
        </div>
      </div>
    </div>
  );
}
