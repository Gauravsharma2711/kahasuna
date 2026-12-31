// Pictures of chosen seconds, to look at before a full render: node tools/stills.mjs <folder> 3 8 12.5 ...
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [out, ...seconds] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: "src/index.ts" }); const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: "Kahasuna", puppeteerInstance: browser });
const list = [...seconds]; await Promise.all([0, 1, 2].map(async () => { for (let s; (s = list.shift()); ) await renderStill({ composition, serveUrl, frame: Math.round(s * 30), output: `${out}/${String(s).padStart(5, "0")}.jpeg`, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5, puppeteerInstance: browser }).catch((e) => console.log(s, e.message.slice(0, 300))); }));
await browser.close({ silent: true });
