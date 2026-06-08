import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "./api";

// ─── Listings ───────────────────────────────────────────────
export function useListings() {
  return useQuery({
    queryKey: ["listings"],
    queryFn: () => api.get("/api/listing-index").then(r => r.data),
  });
}

export function useListing(id) {
  return useQuery({
    queryKey: ["listing", id],
    queryFn: () => api.get(`/api/listing/${id}`).then(r => r.data?.data || r.data),
    enabled: !!id,
  });
}

export function useSearch(params) {
  return useQuery({
    queryKey: ["search", params],
    queryFn: () => api.get("/api/search", { params }).then(r => r.data),
  });
}

// ─── Auth ───────────────────────────────────────────────────
export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: () => api.get("/api/user").then(r => r.data),
    retry: false,
  });
}

// ─── Animals ────────────────────────────────────────────────
export function useAnimals() {
  return useQuery({
    queryKey: ["animals"],
    queryFn: () => api.get("/api/animals").then(r => r.data),
  });
}

export function useCreateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/api/animals", data).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["animals"] }),
  });
}

export function useUpdateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => api.put(`/api/animals/${id}`, data).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["animals"] }),
  });
}

export function useDeleteAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/api/animals/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["animals"] }),
  });
}

// ─── Reservations ───────────────────────────────────────────
export function useUserReservations() {
  return useQuery({
    queryKey: ["reservations", "user"],
    queryFn: () => api.get("/api/reservations/user").then(r => r.data),
  });
}

export function useHostReservations() {
  return useQuery({
    queryKey: ["reservations", "host"],
    queryFn: () => api.get("/api/reservations/host").then(r => r.data),
  });
}

export function useCreateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/api/reservations", data).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}

export function useUpdateReservationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api.patch(`/api/reservations/${id}/status`, { status }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}

// ─── Messages ───────────────────────────────────────────────
export function useConversations() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => api.get("/api/messages").then(r => r.data),
    refetchInterval: 10000, // poll every 10s
  });
}

export function useMessages(userId) {
  return useQuery({
    queryKey: ["messages", userId],
    queryFn: () => api.get(`/api/messages/${userId}`).then(r => r.data),
    enabled: !!userId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/api/messages", data).then(r => r.data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["messages", vars.receiver_id] });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

// ─── Reviews ────────────────────────────────────────────────
export function useReviews(listingId) {
  return useQuery({
    queryKey: ["reviews", listingId],
    queryFn: () => api.get(`/api/listings/${listingId}/reviews`).then(r => r.data),
    enabled: !!listingId,
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/api/reviews", data).then(r => r.data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["reviews", vars.listing_id] }),
  });
}

// ─── Admin ──────────────────────────────────────────────────
export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => api.get("/api/admin/stats").then(r => r.data),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => api.get("/api/admin/users").then(r => r.data),
  });
}
