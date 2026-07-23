// SECURITY: server-side route protection. Runs at the edge before any page is
// rendered, so protected HTML is never sent to unauthenticated browsers. This
// complements (does not replace) the backend's real JWT verification: the role
// check below only decodes the payload for routing and MUST NOT be treated as
// authentication.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/login", "/signup"];
const ADMIN_ROUTES = ["/admin"];
const AUTH_ROUTES = [
  "/dashboard",
  "/wardrobe",
  "/saved-outfits",
  "/outfit",
  "/report",
  "/ai-stylist",
  "/plan-tomorrow",
  "/style-dna",
  "/gap-analysis",
  "/feedback",
  "/profile",
  "/privacy",
  "/onboarding",
];

const decodeJwtPayload = (token: string): { role?: string } | null => {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
};

// NEXT_PUBLIC_API_URL is safe to use here: it is only the public API address,
// never a secret.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// SECURITY: a cookie being *present* does not mean the session is still
// valid - it may have expired or been revoked server-side, and the browser
// won't drop it on its own. Ask the backend, which is the source of truth.
const isSessionValid = async (cookieHeader: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: cookieHeader },
    });
    return response.ok;
  } catch {
    // Backend unreachable: fail closed on the auth-page redirect (don't trust
    // the cookie), so the user can still reach /login instead of being
    // bounced to a dashboard they can't actually use.
    return false;
  }
};

export async function middleware(request: NextRequest) {
  // The backend sets the session as an HttpOnly cookie. HttpOnly hides it from
  // browser JS but middleware runs server-side, so it can read it here.
  // "accessToken" is the current cookie name; "token" is accepted for
  // backwards compatibility during rollout.
  const token =
    request.cookies.get("accessToken")?.value ||
    request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  // Redirect unauthenticated users away from protected routes
  if (AUTH_ROUTES.some((route) => pathname.startsWith(route)) && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect authenticated users away from auth pages - but only once the
  // cookie is confirmed to still be a live session, not just present.
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route)) && token) {
    const cookieHeader = request.headers.get("cookie") ?? "";
    if (await isSessionValid(cookieHeader)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    // Stale/expired/invalid cookie: strip it and let the visitor reach the
    // sign in/sign up page instead of bouncing them to the dashboard.
    const response = NextResponse.next();
    response.cookies.delete("accessToken");
    response.cookies.delete("token");
    return response;
  }

  // Admin routes - decode the role claim for routing only (no signature
  // verification here; the backend verifies on every API call). The admin
  // login page itself must stay reachable.
  if (
    ADMIN_ROUTES.some((route) => pathname.startsWith(route)) &&
    !pathname.startsWith("/admin/login")
  ) {
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    const payload = decodeJwtPayload(token);
    if (!payload) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    if (payload.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

// Sprint check: sprint-1 item 1

// Sprint check: sprint-2 item 1

// Sprint check: sprint-3 item 1

// Sprint check: sprint-4 item 1

// Sprint check: sprint-5 item 1

// Sprint check: sprint-6 item 1

// Sprint check: sprint-7 item 1

// Sprint check: sprint-8 item 1

// Sprint check: sprint-9 item 1
