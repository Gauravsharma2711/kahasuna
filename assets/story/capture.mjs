// node assets/story/capture.mjs <output folder> <name> <page> <width> <height> <scale> [more pages ...]
// With --film first, it saves every frame of one page: node assets/story/capture.mjs --film <output folder> <page> <width> <height> <frames a second>
// Takes exact-size pictures of local pages with the Edge or Chrome already on this computer. No extra package.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const film = process.argv[2] === "--film";
const [folder, ...list] = process.argv.slice(film ? 3 : 2);
const jobs = film ? [{ name: "frame", page: list[0], width: +list[1], height: +list[2], scale: 1, rate: +list[3] }] : [];
if (!film) for (let i = 0; i < list.length; i += 5) jobs.push({ name: list[i], page: list[i + 1], width: +list[i + 2], height: +list[i + 3], scale: +list[i + 4] });
const browser = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(existsSync);
const profile = mkdtempSync(join(tmpdir(), "kahasuna-story-"));
const child = spawn(browser, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const stop = (code) => { child.kill(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); }, 500); };
setTimeout(() => { console.error("The browser took longer than 120 seconds."); stop(1); }, 120_000).unref();

const port = await new Promise((done) => { let text = ""; child.stderr.on("data", (part) => { text += part; const found = text.match(/127\.0\.0\.1:(\d+)/); if (found) done(found[1]); }); });
const [tab] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((t) => t.type === "page");
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((done) => (socket.onopen = done));
const waiting = new Map(); let next = 0, loaded = () => {};
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === "Page.loadEventFired") loaded();
  if (message.id) { const { done, fail } = waiting.get(message.id); message.error ? fail(new Error(message.error.message)) : done(message.result); }
};
const send = (method, params = {}) => new Promise((done, fail) => { waiting.set(++next, { done, fail }); socket.send(JSON.stringify({ id: next, method, params })); });

try {
  mkdirSync(folder, { recursive: true });
  await send("Page.enable");
  for (const { name, page, width, height, scale, rate } of jobs) {
    const [file, query] = page.split("?");
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
    const ready = new Promise((done) => (loaded = done));
    await send("Page.navigate", { url: pathToFileURL(resolve(file)).href + (query ? `?${query}` : "") });
    await ready;
    const { result } = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: "Promise.allSettled([...document.fonts].map((f) => f.load())).then((all) => all.filter((f) => f.status === 'rejected').length)" });
    if (result.value) throw new Error(`${name}: ${result.value} fonts did not load.`);
    if (rate) {
      const frames = Math.round((await send("Runtime.evaluate", { returnByValue: true, expression: "SECONDS" })).result.value * rate);
      for (let i = 0; i < frames; i++) {
        await send("Runtime.evaluate", { expression: `seek(${i / rate})` });
        const { data } = await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
        writeFileSync(join(folder, `${String(i).padStart(4, "0")}.png`), Buffer.from(data, "base64"));
      }
      console.log(`${frames} frames`);
      continue;
    }
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(folder, `${name}.png`), Buffer.from(data, "base64"));
    console.log(`${name}.png ${width * scale} x ${height * scale}`);
  }
  stop(0);
} catch (error) { console.error(error.message); stop(1); }
