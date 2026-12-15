import type { NextConfig } from "next";

// Security headers. CSP is Report-Only on purpose: enforcing it needs per-request nonces for Next's inline scripts.
// Review reports, then move to an enforced, nonce-based policy before public launch.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://upload.wikimedia.org https://thumb.wikimedia.org",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://kmfyoxuzrubankcvuemy.supabase.co",
  "frame-src 'none'",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Content-Security-Policy-Report-Only", value: csp },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  // The pandit directory and pandit sign-up are gone: there is one pandit, introduced on the home page.
  async redirects() { return [
    { source: "/pandits/:path*", destination: "/#pandit", permanent: false },
    // Sign-up is closed (owner's request): customers just phone. Existing accounts can still sign in at /login.
    { source: "/register", destination: "/login", permanent: false },
    // Online booking is gone: customers phone instead.
    { source: "/book/thanks", destination: "/services", permanent: false },
    { source: "/book/:slug", destination: "/services/:slug", permanent: false },
  ]; },
  // Lets pages link straight to the static pictures (src/lib/media.ts).
  env: { NEXT_PUBLIC_STATIC_MEDIA: process.env.STATIC_MEDIA ?? "" },
  async headers() { return [
    { source: "/:path*", headers: securityHeaders },
    // Browsers keep catalogue pictures for 30 days, so return visits do not fetch them again.
    { source: "/m/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
  ]; },
  // The cross-text search reads these files at request time.
  outputFileTracingIncludes: { "/api/treasure/search": ["./public/treasure/*.json", "./data/treasure-full/*.json"] },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
