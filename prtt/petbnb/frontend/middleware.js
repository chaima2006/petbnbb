import { NextResponse } from "next/server";

// Protected routes — require authentication
const PROTECTED_ROUTES = [
  "/reservations",
  "/messages",
  "/my-animals",
  "/mon-profil",
  "/host/create",
  "/admin",
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const needsAuth = PROTECTED_ROUTES.some(p => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  // Read the auth_token cookie set by AuthContext on login
  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // For admin routes, verify role via API
  if (pathname.startsWith("/admin")) {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const res = await fetch(`${apiUrl}/api/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (!res.ok) throw new Error("Unauthorized");
      const user = await res.json();
      if (user.role !== "admin") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    } catch {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/reservations/:path*",
    "/messages/:path*",
    "/my-animals/:path*",
    "/mon-profil/:path*",
    "/host/create/:path*",
    "/admin/:path*",
  ],
};
