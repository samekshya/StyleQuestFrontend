// SECURITY: CSRF protection - reads the csrf-token cookie set by the backend
// (deliberately not HttpOnly so JS can echo it back in a header). The backend
// compares the X-CSRF-Token header against the cookie on every mutating request,
// which a cross-site attacker cannot forge because they cannot read our cookies.

export const getCsrfToken = (): string => {
  if (typeof document === "undefined") return "";
  const cookies = document.cookie.split(";");
  const csrfCookie = cookies.find((c) => c.trim().startsWith("csrf-token="));
  return csrfCookie ? csrfCookie.split("=")[1].trim() : "";
};
