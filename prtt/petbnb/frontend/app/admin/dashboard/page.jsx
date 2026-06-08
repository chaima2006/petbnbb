"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Users, Home, Calendar, DollarSign, Shield, Trash2,
  TrendingUp, CheckCircle, Clock, LogOut, RefreshCw, AlertTriangle, Edit2,
} from "lucide-react";
import api from "../../../lib/api";
import EditListingModal from "../../../components/EditListingModal";
import ProtectedRoute from "../../../lib/ProtectedRoute";
import { useAuth } from "../../../lib/AuthContext";

/* ── helpers ── */
function cn(...classes) { return classes.filter(Boolean).join(" "); }

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={cn(
      "fixed top-5 right-5 z-[100] flex items-center gap-2 px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold text-white transition-all animate-in slide-in-from-top",
      toast.type === "error" ? "bg-red-500" : "bg-emerald-500"
    )}>
      {toast.type === "error" ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
      {toast.msg}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 border-4 border-rose-100 border-t-rose-500 rounded-full animate-spin" />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, bg }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", bg)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? "—"}</p>
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  const s = { admin: "bg-red-50 text-red-600 border-red-200", host: "bg-purple-50 text-purple-600 border-purple-200", user: "bg-gray-100 text-gray-500 border-gray-200" };
  return <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium", s[role] ?? s.user)}>{role}</span>;
}

function StatusBadge({ status }) {
  const s = { pending: "bg-yellow-50 text-yellow-700 border-yellow-200", confirmed: "bg-green-50 text-green-700 border-green-200", cancelled: "bg-red-50 text-red-700 border-red-200", completed: "bg-blue-50 text-blue-700 border-blue-200" };
  return <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium", s[status] ?? s.pending)}>{status}</span>;
}

const TABS = [
  { key: "stats", label: "Vue d'ensemble" },
  { key: "users", label: "Utilisateurs" },
  { key: "listings", label: "Annonces" },
  { key: "reservations", label: "Réservations" },
];

/* ── Main ── */
function AdminDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleting, setDeleting] = useState(null); // id being deleted
const [editModalOpen, setEditModalOpen] = useState(false);
const [editingListing, setEditingListing] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadStats = useCallback(() => {
    api.get("/api/admin/stats").then(r => setStats(r.data)).catch(() => {});
  }, []);

  useEffect(() => { if (user) loadStats(); }, [user, loadStats]);

  useEffect(() => {
    if (!user || tab === "stats") return;
    setLoading(true);
    const ep = { users: "/api/admin/users", listings: "/api/admin/listings", reservations: "/api/admin/reservations" };
    api.get(ep[tab])
      .then(r => {
        if (tab === "users") setUsers(Array.isArray(r.data) ? r.data : []);
        if (tab === "listings") setListings(Array.isArray(r.data) ? r.data : []);
        if (tab === "reservations") setReservations(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => showToast("Erreur de chargement", "error"))
      .finally(() => setLoading(false));
  }, [tab, user]);

  /* ── Delete user ── */
  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Supprimer définitivement « ${name} » ?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/api/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      showToast(`Utilisateur « ${name} » supprimé ✓`);
      loadStats();
    } catch (e) {
      showToast(e.response?.data?.message ?? "Impossible de supprimer cet utilisateur", "error");
    } finally { setDeleting(null); }
  };

  /* ── Delete listing ── */
  const handleDeleteListing = async (id, title) => {
    if (!window.confirm(`Supprimer l'annonce « ${title} » ?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/api/admin/listings/${id}`);
      setListings(prev => prev.filter(l => l.id !== id));
      showToast(`Annonce supprimée ✓`);
      loadStats();
    } catch (e) {
      showToast(e.response?.data?.message ?? "Impossible de supprimer cette annonce", "error");
    } finally { setDeleting(null); }
  };
const handleEditClick = (listing) => {
  setEditingListing(listing);
  setEditModalOpen(true);
};
const handleEditSave = async (payload) => {
  try {
    await api.put(`/api/admin/listings/${editingListing.id}`, payload);
    setListings(prev => prev.map(l => (l.id === editingListing.id ? { ...l, ...payload } : l)));
    showToast('Annonce mise à jour ✓');
    loadStats();
  } catch (e) {
    showToast(e.response?.data?.message ?? 'Erreur de mise à jour', 'error');
  } finally {
    setEditModalOpen(false);
    setEditingListing(null);
  }
};

  /* ── Change role ── */
  const handleRoleChange = async (id, role) => {
    try {
      await api.put(`/api/admin/users/${id}`, { role });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
      showToast("Rôle mis à jour ✓");
    } catch (e) {
      showToast(e.response?.data?.message ?? "Erreur", "error");
    }
  };

  const handleLogout = async () => { await logout(); router.push("/auth/login"); };

  return (
    <div className="min-h-screen bg-slate-50">
      <Toast toast={toast} />

      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-none">Panneau Admin</p>
              <p className="text-xs text-gray-400 mt-0.5">Petbnb</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold px-3 py-1.5 rounded-full">
              <Shield className="w-3.5 h-3.5" /> {user?.name}
            </span>
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-gray-500 hover:text-rose-600 border border-gray-200 hover:border-rose-200 px-3 py-2 rounded-xl transition-colors">
              <LogOut className="w-4 h-4" /><span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={cn("px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors",
                tab === t.key ? "border-rose-500 text-rose-600" : "border-transparent text-gray-500 hover:text-gray-800"
              )}>
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* ── Stats ── */}
        {tab === "stats" && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Vue d&apos;ensemble</h2>
              <button onClick={loadStats} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-xl transition-colors">
                <RefreshCw className="w-4 h-4" /> Actualiser
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard icon={Users}        label="Utilisateurs"      value={stats?.total_users}        bg="bg-blue-500" />
              <StatCard icon={Shield}       label="Administrateurs"   value={stats?.total_admins}       bg="bg-rose-500" />
              <StatCard icon={Users}        label="Hôtes"             value={stats?.total_hosts}        bg="bg-purple-500" />
              <StatCard icon={Home}         label="Annonces"          value={stats?.total_listings}     bg="bg-orange-500" />
              <StatCard icon={Calendar}     label="Réservations"      value={stats?.total_reservations} bg="bg-indigo-500" />
              <StatCard icon={Clock}        label="En attente"        value={stats?.pending}            bg="bg-yellow-500" />
              <StatCard icon={CheckCircle}  label="Confirmées"        value={stats?.confirmed}          bg="bg-emerald-500" />
              <StatCard icon={TrendingUp}   label="Terminées"         value={stats?.completed}          bg="bg-cyan-500" />
              <StatCard icon={DollarSign}   label="Revenus"
                value={stats?.revenue != null ? `${Number(stats.revenue).toLocaleString("fr-FR")} $` : "0 $"}
                bg="bg-green-500" />
            </div>
          </>
        )}

        {/* ── Users ── */}
        {tab === "users" && (
          <>
            <h2 className="text-xl font-bold text-gray-900">Utilisateurs <span className="text-gray-400 font-normal text-sm">({users.length})</span></h2>
            {loading ? <Spinner /> : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
                        {["Utilisateur", "Email", "Rôle", "Inscrit le", "Actions"].map(h => (
                          <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-rose-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                {u.name?.slice(0, 2).toUpperCase()}
                              </div>
                              <span className="font-medium text-gray-900">{u.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-gray-500">{u.email}</td>
                          <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs">{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <select
                                value={u.role}
                                onChange={e => handleRoleChange(u.id, e.target.value)}
                                className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-rose-300 cursor-pointer"
                              >
                                <option value="user">user</option>
                                <option value="host">host</option>
                                <option value="admin">admin</option>
                              </select>
                              <button
                                onClick={() => handleDeleteUser(u.id, u.name)}
                                disabled={deleting === u.id}
                                className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-40"
                                title="Supprimer l'utilisateur"
                              >
                                {deleting === u.id
                                  ? <div className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                                  : <Trash2 className="w-4 h-4" />
                                }
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && <p className="text-center py-12 text-gray-400 text-sm">Aucun utilisateur</p>}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Listings ── */}
        {tab === "listings" && (
          <>
            <h2 className="text-xl font-bold text-gray-900">Annonces <span className="text-gray-400 font-normal text-sm">({listings.length})</span></h2>
            {loading ? <Spinner /> : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
                        {["", "Titre", "Hôte", "Localisation", "Prix", "Action"].map(h => (
                          <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {listings.map(l => (
                        <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                              {l.photos?.[0]
                                ? <img src={l.photos[0]} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center text-xl">🏠</div>
                              }
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-medium text-gray-900 max-w-[220px]">
                            <p className="truncate">{l.listing_title}</p>
                          </td>
                          <td className="px-5 py-3.5 text-gray-500">{l.user?.name ?? "—"}</td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs">{l.localisation ?? "—"}</td>
                          <td className="px-5 py-3.5 font-semibold text-gray-900">{l.price} $</td>
                          <td className="px-5 py-3.5">
                            <button
  onClick={() => handleEditClick(l)}
  className="p-1.5 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors mr-2"
  title="Modifier l'annonce"
>
  <Edit2 className="w-4 h-4" />
</button>
<button
  onClick={() => handleDeleteListing(l.id, l.listing_title)}
  disabled={deleting === l.id}
  className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-40"
  title="Supprimer l'annonce"
>
  {deleting === l.id
    ? <div className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
    : <Trash2 className="w-4 h-4" />
  }
</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {listings.length === 0 && <p className="text-center py-12 text-gray-400 text-sm">Aucune annonce</p>}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Reservations ── */}
        {tab === "reservations" && (
          <>
            <h2 className="text-xl font-bold text-gray-900">Réservations <span className="text-gray-400 font-normal text-sm">({reservations.length})</span></h2>
            {loading ? <Spinner /> : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
                        {["Client", "Annonce", "Dates", "Nuits", "Total", "Statut"].map(h => (
                          <th key={h} className="px-5 py-3 font-semibold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {reservations.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-gray-900">{r.user?.name ?? "—"}</td>
                          <td className="px-5 py-3.5 text-gray-500 max-w-[200px]"><p className="truncate">{r.listing?.listing_title ?? "—"}</p></td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs whitespace-nowrap">
                            {new Date(r.date_start).toLocaleDateString("fr-FR")} → {new Date(r.date_end).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-5 py-3.5 text-gray-600">{r.nights ?? "—"}</td>
                          <td className="px-5 py-3.5 font-semibold text-gray-900">{r.total_price} $</td>
                          <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {reservations.length === 0 && <p className="text-center py-12 text-gray-400 text-sm">Aucune réservation</p>}
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <EditListingModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        listing={editingListing}
        onSave={handleEditSave}
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminDashboard />
    </ProtectedRoute>
  );
}
