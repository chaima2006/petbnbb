"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

/**
 * Wrap any page that requires authentication.
 * Shows a centered spinner while the session is being restored,
 * then redirects to /auth/login if no user is found.
 *
 * Usage:
 *   export default function MyPage() {
 *     return (
 *       <ProtectedRoute>
 *         <ActualContent />
 *       </ProtectedRoute>
 *     );
 *   }
 */
export default function ProtectedRoute({ children, requiredRole = null }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // still initialising — do nothing yet

    if (!user) {
      // No session → go to login
      const path = window.location.pathname + window.location.search;
      router.replace(`/auth/login?redirect=${encodeURIComponent(path)}`);
      return;
    }

    if (requiredRole && user.role !== requiredRole) {
      // Wrong role (e.g. non-admin trying to reach /admin)
      router.replace("/");
    }
  }, [user, loading, requiredRole, router]);

  // While loading, show a full-screen spinner (prevents flash)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Chargement…</p>
        </div>
      </div>
    );
  }

  // If not authenticated / wrong role, render nothing (redirect in progress)
  if (!user || (requiredRole && user.role !== requiredRole)) {
    return null;
  }

  return <>{children}</>;
}
