import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// On your own computer the keys live in one file, .env in the repo root, which the research scripts also use.
// On Vercel that file does not exist and the settings come from the dashboard.
// A setting that is already present, even an empty one, is never replaced.
if (existsSync("../.env")) process.loadEnvFile("../.env");

const nextConfig: NextConfig = {
  agentRules: false, // do not write an AGENTS.md file; our rules are in CLAUDE.md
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
