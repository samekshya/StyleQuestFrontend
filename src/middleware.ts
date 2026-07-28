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
  "/community",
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

export function middleware(request: NextRequest) {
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

  // Redirect authenticated users away from auth pages
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route)) && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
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
