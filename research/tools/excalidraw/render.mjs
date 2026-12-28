// node render.mjs <plans.json> <output folder>
// Serves the page on this computer only, opens it in a hidden browser and saves what Excalidraw makes.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const [plansFile, output] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const library = join(here, "node_modules/@excalidraw/excalidraw/dist/prod");
const browser = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(existsSync);

const script = buildSync({ absWorkingDir: here, entryPoints: ["page.js"], bundle: true, write: false, format: "iife", loader: { ".woff2": "dataurl" },
  conditions: ["production"], define: { "process.env.NODE_ENV": '"production"', "import.meta.url": '"http://localhost/"' }, outdir: "x", logLevel: "error" })
  .outputFiles.find((f) => f.path.endsWith(".js")).text;

// Google's Nunito subsets, named by the letters they cover.
const ranges = { TA3: "U+0460-052F", TQ3: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  Tk3: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116", To3: "U+0100-02BA,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0", Ts3: "U+0102-0103,U+0110-0111,U+1EA0-1EF9,U+20AB" };
const fonts = readdirSync(join(library, "fonts/Nunito")).map((file) => ({ url: `/library/fonts/Nunito/${file}`, range: ranges[file.match(/kh.(T.3)/)?.[1] ?? file.match(/khd(T.3)/)[1]] }));

const profile = mkdtempSync(join(tmpdir(), "kahasuna-figures-"));
let child;
const finish = (code, message) => {
  console.log(message);
  child?.kill();
  server.close();
  setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); }, 500);
};
const server = createServer((request, response) => {
  if (request.method === "POST") {
    const parts = [];
    request.on("data", (part) => parts.push(part)).on("end", () => {
      const body = Buffer.concat(parts).toString("utf8");
      response.end();
      if (request.url.startsWith("/save/")) writeFileSync(join(output, basename(request.url)), body.trimEnd() + "\n");
      else if (request.url === "/done") finish(0, "Figures saved.");
      else finish(1, body);
    });
    return;
  }
  const send = (type, body) => response.writeHead(200, { "Content-Type": type }).end(body);
  if (request.url === "/") return send("text/html", '<!doctype html><meta charset="utf-8"><script>window.EXCALIDRAW_ASSET_PATH = location.origin + "/library/"; window.EXCALIDRAW_EXPORT_SOURCE = "https://excalidraw.com"</script><script src="/page.js"></script>');
  if (request.url === "/page.js") return send("text/javascript", script);
  if (request.url === "/fonts.json") return send("application/json", JSON.stringify(fonts));
  if (request.url === "/plans.json") return send("application/json", readFileSync(plansFile));
  const font = request.url.match(/^\/library\/(fonts\/\w+\/[\w-]+\.woff2)$/);
  if (font && existsSync(join(library, font[1]))) return send("font/woff2", readFileSync(join(library, font[1])));
  response.writeHead(404).end();
});
server.listen(0, "127.0.0.1", () => {
  child = spawn(browser, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/`], { stdio: "ignore" });
});
setTimeout(() => finish(1, "The browser took longer than 60 seconds."), 60_000).unref();
