const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const apiHost = new URL(
  apiUrl.startsWith("http") ? apiUrl : `http://${apiUrl}`,
).origin;

// SECURITY: HTTP response security headers applied to every route.
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    // SECURITY: Content Security Policy - blocks inline script injection from
    // untrusted sources, restricts image/font/connect origins to what the app
    // actually uses. blob: in img-src is required for the wardrobe photo
    // preview (react-dropzone uses URL.createObjectURL).
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'", // Next.js requires these
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // images.pexels.com: demo/seed wardrobe photos (placeholders, not real Cloudinary uploads)
      "img-src 'self' data: blob: https://res.cloudinary.com https://images.pexels.com",
      "font-src 'self' https://fonts.gstatic.com",
      `connect-src 'self' http://localhost:5000 ${apiHost} https://accounts.google.com https://*.googleapis.com`,
      "frame-ancestors 'none'",
    ].join("; "),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
