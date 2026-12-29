import { defineConfig } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, channel: "msedge" },
  projects: [
    { name: "phone", use: { viewport: { width: 360, height: 740 } } },
    { name: "laptop", use: { viewport: { width: 1366, height: 768 } } },
  ],
  // Runs the built app, so run "npm run build" first. All four settings are empty here on purpose.
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    env: { GEMINI_API_KEY: "", GEMINI_MODEL: "", SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
  },
});
