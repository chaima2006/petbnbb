"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { Send, MessageCircle, CheckCheck, Clock, Search, X, Dog, HeartPulse, Activity } from "lucide-react";
import { useSearchParams } from "next/navigation";
import api from "../../lib/api";
import ProtectedRoute from "../../lib/ProtectedRoute";
import { useAuth } from "../../lib/AuthContext";
import PropTypes from "prop-types";
import Navbar from "../../components/Navbar";
import Link from "next/link";

function Avatar({ name, src, size = 12 }) {
  const initials = name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  if (src)
    return <img src={src} alt="" className={`w-${size} h-${size} rounded-[18px] object-cover shadow-sm`} />;
  return (
    <div className={`w-${size} h-${size} rounded-[18px] bg-rose-50 text-rose-500 flex items-center justify-center font-black text-xs border border-rose-100`}>
      {initials}
    </div>
  );
}
Avatar.propTypes = { name: PropTypes.string, src: PropTypes.string, size: PropTypes.number };

function MessagesContent() {
  const { user: me } = useAuth();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get("userId");

  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPetModal, setShowPetModal] = useState(false);
  const [myPets, setMyPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(false);
  const bottomRef = useRef(null);

  // Load conversations
  useEffect(() => {
    if (!me) return;
    const fetchConvs = () => {
      api.get("/api/messages").then((r) => {
        setConversations(r.data);
      }).catch(() => { });
    };
    fetchConvs();
    const itv = setInterval(fetchConvs, 10000); // 10s for sidebar
    return () => clearInterval(itv);
  }, [me]);

  // Handle targetUserId from URL
  useEffect(() => {
    if (targetUserId && conversations.length > 0) {
      const userIdInt = parseInt(targetUserId);
      const existing = conversations.find(c => c.user?.id === userIdInt);
      if (existing) {
        setSelectedUser(existing.user);
      } else if (!selectedUser || selectedUser.id !== userIdInt) {
        api.get(`/api/user/${targetUserId}`).then(res => {
          setSelectedUser(res.data);
        }).catch(() => { });
      }
    }
  }, [targetUserId, conversations]);

  // Load messages for selected user
  useEffect(() => {
    if (!selectedUser) return;
    const fetchMsgs = () => {
      api.get(`/api/messages/${selectedUser.id}`)
        .then((r) => {
          if (JSON.stringify(r.data) !== JSON.stringify(messages)) {
            setMessages(r.data);
          }
        })
        .catch(() => setMessages([]));
    };

    setLoading(true);
    fetchMsgs();
    const itv = setInterval(fetchMsgs, 3000); // 3s for chat
    setLoading(false);
    return () => clearInterval(itv);
  }, [selectedUser]);

  useEffect(() => {
    const chatContainer = bottomRef.current?.parentElement;

    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [messages.length]);

  const fetchMyPets = async () => {
    setLoadingPets(true);
    try {
      const res = await api.get("/api/animals");
      setMyPets(res.data?.data || res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingPets(false);
    }
  };

  const openPetModal = () => {
    setShowPetModal(true);
    fetchMyPets();
  };

  const sendPetProfile = async (pet) => {
    setShowPetModal(false);
    if (!selectedUser) return;

    const payload = `[PET_PROFILE] ${JSON.stringify(pet)}`;

    const tempId = Date.now();
    setMessages(prev => [...prev, { id: tempId, sender_id: me.id, content: payload, created_at: new Date().toISOString(), is_optimistic: true }]);

    try {
      const { data } = await api.post("/api/messages", {
        receiver_id: selectedUser.id,
        content: payload,
      });
      setMessages(prev => prev.map(m => m.id === tempId ? data : m));
    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempId));
    }
  };

  const sendMessage = async () => {
    if (!newMsg.trim() || !selectedUser) return;
    const content = newMsg.trim();
    setNewMsg("");

    // Optimistic
    const tempId = Date.now();
    setMessages(prev => [...prev, { id: tempId, sender_id: me.id, content, created_at: new Date().toISOString(), is_optimistic: true }]);

    try {
      const { data } = await api.post("/api/messages", {
        receiver_id: selectedUser.id,
        content,
      });
      setMessages(prev => prev.map(m => m.id === tempId ? data : m));
    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setNewMsg(content);
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 md:w-96 bg-white border-r border-gray-100 flex flex-col shrink-0">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Messages</h1>
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-rose-500 transition-colors" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 pl-11 pr-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-rose-50 focus:bg-white focus:border-rose-200 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 space-y-2 custom-scrollbar">
            {conversations.length === 0 ? (
              <div className="p-10 text-center space-y-4 opacity-30">
                <p className="text-5xl">💬</p>
                <p className="text-xs font-black uppercase tracking-[0.2em]">Aucune conversation</p>
              </div>
            ) : (
              conversations
                .filter((conv) =>
                  conv.user?.name
                    ?.toLowerCase()
                    .includes(search.toLowerCase())
                )
                .map((conv) => (
                  <button
                    key={conv.user?.id}
                    onClick={() => setSelectedUser(conv.user)}
                    className={`w-full text-left flex items-center gap-4 p-4 rounded-[24px] transition-all duration-300 relative group ${selectedUser?.id === conv.user?.id ? "bg-rose-50/50 shadow-sm" : "hover:bg-gray-50"}`}
                  >
                    <div className="relative shrink-0">
                      <Avatar name={conv.user?.name} src={conv.user?.avatar} size={14} />
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className={`text-sm font-black truncate ${selectedUser?.id === conv.user?.id ? "text-rose-600" : "text-gray-900"}`}>{conv.user?.name}</p>
                        {conv.unread > 0 && (
                          <span className="bg-rose-500 text-white text-[10px] font-black rounded-full px-1.5 py-0.5 shrink-0">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-gray-400 truncate tracking-tight">{conv.last_message}</p>
                    </div>
                  </button>
                ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-[#fdfdfd]">
          {!selectedUser ? (
            <div className="flex-1 flex items-center justify-center p-12">
              <div className="text-center max-w-sm">
                <div className="w-24 h-24 rounded-[40px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] flex items-center justify-center text-5xl mx-auto mb-8 animate-bounce duration-[3s]">
                  ✨
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">Vos discussions</h2>
                <p className="text-sm font-medium text-gray-400 leading-relaxed">Choisissez une conversation pour commencer à échanger avec la communauté Petbnb.</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-5 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                  <Avatar name={selectedUser.name} src={selectedUser.avatar} size={12} />
                  <div>
                    <h3 className="font-black text-gray-900 text-lg leading-tight mb-0.5">{selectedUser.name}</h3>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">En ligne · {selectedUser.role || "Membre"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-8 py-10 space-y-8 custom-scrollbar">
                {messages.map((msg, idx) => {
                  const isMe = msg.sender_id === me?.id;
                  const isSameSender = messages[idx - 1]?.sender_id === msg.sender_id;

                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"} ${isSameSender ? "-mt-6" : ""}`}>
                      <div className={`group relative max-w-[85%] sm:max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        {msg.content.startsWith("[PET_PROFILE]") ? (
                          <div className={`
                            w-full rounded-[30px] overflow-hidden text-sm font-medium shadow-lg transition-all duration-300 hover:shadow-xl border border-gray-100 bg-white
                            ${isMe ? "rounded-br-none shadow-gray-200" : "rounded-bl-none shadow-gray-100"}
                          `}>
                            {(() => {
                              try {
                                const pet = JSON.parse(msg.content.replace("[PET_PROFILE]", "").trim());
                                return (
                                  <div className="flex flex-col">
                                    <div className="bg-rose-50 px-6 py-4 border-b border-rose-100 flex items-center justify-between">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-xl overflow-hidden">
                                          {(pet.photo || (pet.photos && pet.photos.length > 0)) ? (
                                            <img src={pet.photo || pet.photos[0]} alt="" className="w-full h-full object-cover" />
                                          ) : "🐾"}
                                        </div>
                                        <div>
                                          <p className="font-black text-gray-900 text-base leading-tight">{pet.name}</p>
                                          <p className="text-xs font-bold text-rose-500 uppercase tracking-widest">{pet.type} {pet.breed ? `· ${pet.breed}` : ""}</p>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="p-6 space-y-4">
                                      <div className="flex flex-wrap gap-2 text-xs">
                                        {[pet.age ? `${pet.age} ans` : "", pet.sex, pet.vaccination_status].filter(Boolean).map(badge => (
                                          <span key={badge} className="px-3 py-1 bg-gray-50 border border-gray-100 rounded-lg text-gray-600 font-bold">
                                            {badge}
                                          </span>
                                        ))}
                                      </div>

                                      <div className="grid grid-cols-1 gap-3">
                                        {pet.medical_notes && (
                                          <div className="flex items-start gap-2 bg-red-50 p-3 rounded-xl border border-red-100 text-red-700 text-xs">
                                            <HeartPulse className="w-4 h-4 shrink-0 mt-0.5" />
                                            <div>
                                              <p className="font-black mb-0.5">Santé</p>
                                              <p className="font-medium">{pet.medical_notes}</p>
                                            </div>
                                          </div>
                                        )}
                                        {pet.behavior_notes && (
                                          <div className="flex items-start gap-2 bg-orange-50 p-3 rounded-xl border border-orange-100 text-orange-700 text-xs">
                                            <Activity className="w-4 h-4 shrink-0 mt-0.5" />
                                            <div>
                                              <p className="font-black mb-0.5">Comportement</p>
                                              <p className="font-medium">{pet.behavior_notes}</p>
                                            </div>
                                          </div>
                                        )}
                                      </div>

                                      {(pet.food_type || pet.meals_per_day || pet.night_habits || pet.social) && (
                                        <div className="pt-3 border-t border-gray-50 grid grid-cols-2 gap-2 text-[11px]">
                                          {pet.food_type && <div><p className="font-black text-gray-400 uppercase tracking-widest">Nourriture</p><p className="font-bold text-gray-900">{pet.food_type}</p></div>}
                                          {pet.meals_per_day && <div><p className="font-black text-gray-400 uppercase tracking-widest">Repas/jour</p><p className="font-bold text-gray-900">{pet.meals_per_day}</p></div>}
                                          {pet.night_habits && <div><p className="font-black text-gray-400 uppercase tracking-widest">Nuit</p><p className="font-bold text-gray-900">{pet.night_habits}</p></div>}
                                          {pet.social && <div><p className="font-black text-gray-400 uppercase tracking-widest">Sociable</p><p className="font-bold text-gray-900">{pet.social}</p></div>}
                                        </div>
                                      )}

                                      <div className="pt-2">
                                        <Link href={`/animals/${pet.id}`} className="block text-center bg-gray-900 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-xl hover:bg-rose-500 transition-colors">
                                          Voir le profil complet
                                        </Link>
                                      </div>
                                    </div>
                                  </div>
                                );
                              } catch (e) {
                                return "Erreur d'affichage du profil animal.";
                              }
                            })()}
                          </div>
                        ) : (
                          <div className={`
                            px-6 py-4 rounded-[30px] text-sm font-medium shadow-sm transition-all duration-300 hover:shadow-md
                            ${isMe
                              ? "bg-gray-900 text-white rounded-br-none shadow-gray-100"
                              : "bg-white border border-gray-100 text-gray-800 rounded-bl-none"}
                          `}>
                            {msg.content}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] font-bold text-gray-300 uppercase">
                            {new Date(msg.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          {isMe && (msg.is_optimistic ? <div className="w-2 h-2 border-2 border-rose-200 border-t-rose-500 rounded-full animate-spin" /> : <CheckCheck className="w-3.5 h-3.5 text-rose-500" />)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} className="h-4" />
              </div>

              <div className="p-8 bg-white border-t border-gray-50">
                <div className="max-w-4xl mx-auto flex gap-3 items-center bg-gray-50/80 border border-gray-100 rounded-[28px] px-3 py-3 focus-within:ring-4 focus-within:ring-rose-50 focus-within:bg-white focus-within:border-rose-200 transition-all duration-300">
                  <button
                    type="button"
                    onClick={openPetModal}
                    title="Partager un animal"
                    className="w-10 h-10 shrink-0 rounded-2xl bg-white border border-gray-100 text-rose-500 hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center transition-all shadow-sm group"
                  >
                    <Dog className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </button>
                  <input
                    type="text"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                    placeholder="Écrivez votre message..."
                    className="flex-1 bg-transparent border-none outline-none text-sm font-bold py-2 px-2 text-gray-900 placeholder:text-gray-400 placeholder:font-medium"
                  />
                  <button
                    type="button"
                    onClick={sendMessage}
                    disabled={!newMsg.trim()}
                    className="bg-gray-900 hover:bg-rose-500 disabled:opacity-20 text-white rounded-2xl w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-xl shadow-gray-200 active:scale-90 shrink-0"
                  >
                    <Send className="w-5 h-5 fill-current" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showPetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Partager un animal</h3>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Sélectionnez le profil à envoyer</p>
              </div>
              <button onClick={() => setShowPetModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar bg-gray-50/30">
              {loadingPets ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" /></div>
              ) : myPets.length === 0 ? (
                <div className="text-center py-8">
                  <span className="text-4xl block mb-4">😿</span>
                  <p className="text-sm font-bold text-gray-500">Vous n'avez aucun animal enregistré.</p>
                </div>
              ) : (
                myPets.map(pet => (
                  <button
                    key={pet.id}
                    onClick={() => sendPetProfile(pet)}
                    className="w-full bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4 hover:border-rose-300 hover:shadow-lg transition-all text-left group"
                  >
                    <div className="w-14 h-14 shrink-0 rounded-[18px] bg-rose-50 flex items-center justify-center overflow-hidden">
                      {(pet.photo || (pet.photos && pet.photos.length > 0)) ? (
                        <img src={pet.photo || pet.photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      ) : <Dog className="w-6 h-6 text-rose-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-gray-900 text-base">{pet.name}</p>
                      <p className="text-xs font-bold text-gray-400 truncate mt-0.5">{pet.type} • {pet.age} ans</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                      <Send className="w-3.5 h-3.5 ml-0.5" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" /></div>}>
        <MessagesContent />
      </Suspense>
    </ProtectedRoute>
  );
}
