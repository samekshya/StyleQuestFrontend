// SECURITY: HttpOnly cookie auth - the JWT is no longer readable by JavaScript.
// The backend sets it as an HttpOnly cookie; the browser attaches it
// automatically because every request is sent with credentials enabled.
// No Authorization header is built from client-readable storage any more.
import axios from "axios";
import { getCsrfToken } from "./csrf";

// NEXT_PUBLIC_API_URL is safe to expose to the browser: it is only the public
// address of the API, not a secret. Never put keys or tokens in NEXT_PUBLIC_ vars.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true, // sends HttpOnly cookies automatically (fetch: credentials 'include')
  headers: {
    "Content-Type": "application/json",
  },
});

// SECURITY: CSRF protection - echo the csrf-token cookie back as a header on
// every state-changing request so the backend can verify same-origin intent.
api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method)) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      config.headers["X-CSRF-Token"] = csrfToken;
    }
  }
  return config;
});

// Pages where a 401 must NOT trigger a redirect (we are already on them).
const AUTH_PAGES = ["/login", "/signup", "/admin/login", "/auth/google/callback"];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // SECURITY: session expiry handling - token expired or invalid, send the
    // user to login. The cookie is HttpOnly so there is nothing to clean up
    // client-side; the backend clears it on logout.
    if (error.response?.status === 401 && typeof window !== "undefined") {
      // AuthProvider probes /auth/me on every page, including public ones
      // like the landing page, just to learn whether a session exists. A 401
      // there means "not logged in", not "session expired" - it must not
      // force a redirect, or unauthenticated visitors get bounced off public
      // pages. Only 401s from other endpoints represent an actual
      // authenticated action failing mid-session.
      const requestUrl: string = error.config?.url ?? "";
      const isAuthProbe = requestUrl.includes("/auth/me");
      const path = window.location.pathname;
      const onAuthPage = AUTH_PAGES.some((p) => path.startsWith(p));
      if (!isAuthProbe && !onAuthPage) {
        window.location.href = "/login";
      }
    }
    // 423 (account locked) and 429 (rate limited) are passed through so the
    // calling form can show a specific message.
    return Promise.reject(error);
  }
);

export default api;
