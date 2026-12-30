import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["scripts/live.ts", "scripts/proof.ts", "scripts/irys.ts"] } });
