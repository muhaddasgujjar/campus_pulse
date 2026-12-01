import type { NextConfig } from "next";

/**
 * Security headers (SEC-4). The content security policy allows only this site, the API
 * (HTTPS and the chat WebSocket) and Supabase Auth. Next.js needs inline scripts and styles
 * without a nonce setup; `next dev` also needs eval for fast refresh.
 * The microphone stays allowed for this site only: voice messages and live mode use it.
 */
function origin(url: string | undefined): string | null {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
}

function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV === "development";
  const api = origin(process.env.NEXT_PUBLIC_API_URL) ?? (dev ? "http://localhost:8000" : null);
  const ws = origin(process.env.NEXT_PUBLIC_WS_URL) ?? (api ? api.replace(/^http/, "ws") : null);
  const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const connect = ["'self'", api, ws, supabase, supabase?.replace(/^https/, "wss")];
  if (dev) connect.push("ws://localhost:*"); // fast refresh
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self' blob:",
    `connect-src ${connect.filter(Boolean).join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
