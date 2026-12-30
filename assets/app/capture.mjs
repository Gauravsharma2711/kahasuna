// Takes the pictures for assets/app/build.py from the running app, with its own fonts and drawings. It uses the made-up sample.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(new URL("../../app/package.json", import.meta.url))("@playwright/test");
const [site, out, only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });

/** The picture that WhatsApp and LinkedIn show for our link. */
async function preview() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, javaScriptEnabled: false, bypassCSP: true });
  await page.goto(site);
  await page.evaluate(() => {
    const art = (box, style) => { const s = document.querySelector(`svg[viewBox="${box}"]`).cloneNode(true); s.setAttribute("class", ""); s.setAttribute("style", `position:absolute;${style}`); return s.outerHTML; };
    const drawings = art("0 0 120 150", "left:900px;top:70px;height:290px") + art("0 0 110 150", "left:665px;top:392px;height:190px;transform:rotate(-7deg)") + art("0 0 170 84", "left:812px;top:425px;height:118px;transform:rotate(4deg)") + art("0 0 120 132", "left:1062px;top:462px;height:160px;transform:rotate(17deg)");
    document.body.innerHTML = `<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#f7f3ea;color:#17231c">
      <p style="position:absolute;left:72px;top:62px;font-size:32px;font-weight:600;color:#cf3a1b">Kahasuna</p>
      <h1 style="position:absolute;left:70px;top:118px;width:800px;font-size:104px;line-height:1;letter-spacing:-.03em">You said it.<br>Did they hear&nbsp;it?</h1>
      <p style="position:absolute;left:72px;top:408px;width:560px;font-size:34px;line-height:1.35">Check if your amounts, dates and order numbers survived their reply.</p>${drawings}</div>`;
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/preview.png` });
}

/** The sample, from the first message to the ready correction, on a phone. */
async function clip() {
  const page = await browser.newPage({ viewport: { width: 400, height: 560 }, deviceScaleFactor: 1.8, bypassCSP: true });
  await page.addInitScript(() => sessionStorage.setItem("intro", "1"));
  await page.goto(site);
  await page.addStyleTag({ content: "header{display:none!important}html{scroll-behavior:auto!important}" });
  await page.waitForTimeout(1200);
  let on = true, n = 0;
  const times = [];
  const camera = (async () => { const start = Date.now(); while (on) { times.push(Date.now() - start); await page.screenshot({ path: `${out}/clip-${String(n++).padStart(4, "0")}.png` }); } times.push(Date.now() - start); })();
  const wait = (ms) => page.waitForTimeout(ms);
  /** Moves the page slowly until the element is `top` pixels below the edge. */
  const glide = (locator, top = 16) => locator.evaluate((e, top) => new Promise((done) => {
    const from = scrollY, to = from + e.getBoundingClientRect().top - top, start = performance.now();
    const step = (now) => { const t = Math.min(1, (now - start) / 900); scrollTo(0, from + (to - from) * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }), top);
  const check = page.locator("#check");
  await wait(1500);
  await glide(check); await wait(1800);
  const find = page.getByRole("button", { name: "Find my facts" });
  await glide(find, 440); await wait(500); await find.click(); await wait(500);
  await glide(check); await wait(2000);
  const reply = page.getByRole("button", { name: "Check their reply" });
  await glide(reply, 440); await wait(1300); await reply.click();
  await wait(300); await glide(check); await wait(4500);
  const ready = page.getByText("Your correction is ready");
  await glide(ready, 40); await wait(3500);
  on = false; await camera;
  writeFileSync(`${out}/times.json`, JSON.stringify(times));
  console.log(`${n} pictures in ${times.at(-1) / 1000} seconds`);
}

await Promise.all([preview(), only !== "--preview" && clip()]);
await browser.close();
