import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// On your own computer the keys live in one file, .env in the repo root, which the research scripts also use.
// On Vercel that file does not exist and the settings come from the dashboard.
// A setting that is already present, even an empty one, is never replaced.
if (existsSync("../.env")) process.loadEnvFile("../.env");

// What the browser may load and where it may send data: only our own site. So even a bug in the page could not send a text elsewhere.
// Next.js puts small scripts inside the page, so 'unsafe-inline' is needed. "npm run dev" needs more, so this is for the built app only.
const policy = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
  "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");
const headers = [
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: policy }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers }],
  // Do not let Next.js write an AGENTS.md file. Our rules are in CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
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
