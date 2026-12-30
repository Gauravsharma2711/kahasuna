// Opens our sample file in Irys's own tool, and checks that their code would write the same board. Run it by hand: npm run irys
// It starts @iqidis/blackboard-mcp 0.2.4 through npx. The package is not one of ours, because it needs an old zod with a known problem.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createInterface } from "node:readline";
import { expect, test } from "vitest";
import { SAMPLES, checkSample } from "../src/data/samples";
import { board, findings } from "../src/irys/board";
import { KINDS } from "../src/engine/types";

test("Irys's tool opens our file and makes the same board", async () => {
  const folder = mkdtempSync(`${tmpdir()}/kahasuna-irys-`);
  cpSync("../irys/sample/.blackboard", `${folder}/.blackboard`, { recursive: true });
  const tool = spawn("npx -y @iqidis/blackboard-mcp@0.2.4", { shell: true, cwd: folder, env: { ...process.env, CLAUDE_PROJECT_DIR: folder, BLACKBOARD_MCP_OUTPUT: "json" }, stdio: ["pipe", "pipe", "ignore"] });
  const waiting = new Map<number, (answer: { result: { content: { text: string }[] } }) => void>();
  createInterface({ input: tool.stdout }).on("line", (line) => { const answer = JSON.parse(line); waiting.get(answer.id)?.(answer); });
  let next = 0;
  const send = (method: string, params: object) => new Promise<{ result: { content: { text: string }[] } }>((done) => {
    waiting.set(++next, done);
    tool.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: next, method, params }) + "\n");
  });
  const call = async (name: string, args: object = {}) => JSON.parse((await send("tools/call", { name, arguments: args })).result.content[0].text);
  try {
    await send("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "kahasuna-test", version: "1" } });
    tool.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");

    // 1. Their tool lists, reads and draws our sample file.
    const list = JSON.stringify(await call("bb_list"));
    expect(list).toContain("sample");
    const state = await call("bb_get_state", { blackboard_id: "sample" });
    console.log("bb_get_state:", JSON.stringify(state).slice(0, 700));
    const ready = await call("bb_convergence", { blackboard_id: "sample" });
    console.log("bb_convergence:", JSON.stringify(ready).slice(0, 700));
    console.log("bb_export:", JSON.stringify(await call("bb_export", { blackboard_id: "sample" })).slice(0, 400));

    // 2. The same entries, added with their code, give the same entries and questions as our file.
    for (const kind of KINDS) {
      const { original, rewrite } = SAMPLES[kind];
      const check = checkSample(kind);
      const { blackboard_id } = await call("bb_create", { task: "test" });
      // Their counters go on from the last board, so we compare after counting from 1 again.
      const { entries } = findings(check, original, rewrite);
      const first = Number((await call("bb_add_entries", { blackboard_id, worker_id: "kahasuna", entries: [{ content: "start" }] })).created_entries[0].id.slice(1));
      const moved = (ids: string[], by: number) => ids.map((id) => `e${Number(id.slice(1)) + by}`);
      await call("bb_add_entries", { blackboard_id, worker_id: "kahasuna", entries: entries.map(({ source, ...e }) => ({ ...e, ...(source && { source }), supports_entries: moved(e.supports_entries, first), contradicts_entries: moved(e.contradicts_entries, first) })) });
      const theirs = JSON.parse(readFileSync(`${folder}/.blackboard/${blackboard_id}/state.json`, "utf8"));
      const ours = board(check, original, rewrite, "test", new Date());
      const back = (e: { id: string; supports_entries: string[]; contradicts_entries: string[] }) => ({ ...e, id: moved([e.id], -first)[0], supports_entries: moved(e.supports_entries, -first), contradicts_entries: moved(e.contradicts_entries, -first) });
      expect(theirs.entries.slice(1).map(back), kind).toEqual(ours.entries);
      expect(theirs.signals.map((s: { id: string; origin_entry: string }, i: number) => ({ ...s, id: `s${i + 1}`, origin_entry: moved([s.origin_entry], -first)[0] })), kind).toEqual(ours.signals);
      expect(Object.keys(theirs).sort()).toEqual(Object.keys(ours).sort());
    }
    expect(existsSync(`${folder}/.blackboard/sample/state.json`)).toBe(true);
  } finally {
    tool.stdin.end();
    tool.kill();
  }
}, 90_000);
