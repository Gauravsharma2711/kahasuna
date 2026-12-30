import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { SAMPLES } from "../src/data/samples";
import { KINDS } from "../src/engine/types";

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const intro = (page: Page) => page.getByRole("region", { name: "Opening animation" });

/** Puts the user's own text in and finds its facts. */
async function own(page: Page, text: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Use my own text" }).click();
  await page.getByLabel("Your message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Find my facts" }).click();
}
async function reply(page: Page, text: string) {
  await page.getByLabel("Their reply", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Check their reply" }).click();
}

test("the opening plays once, can be skipped, and the page behind it is ready", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/");
  await expect(intro(page)).toBeVisible();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(intro(page)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You said it.Did they hear it?");
  await page.reload();
  await expect(page.getByRole("button", { name: "Find my facts" })).toBeVisible();
  await expect(intro(page)).toBeHidden();
  expect(await fits(page)).toBe(true);
  expect(problems).toEqual([]);
});

test("the opening ends by itself after 5 seconds", async ({ page }) => {
  await page.goto("/");
  await expect(intro(page)).toBeVisible();
  await expect(intro(page)).toBeHidden({ timeout: 7000 });
});

test.describe("with less motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("there is no opening, and the sample works with no AI and no request", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/")) calls.push(r.url()); });
    await page.goto("/");
    await expect(intro(page)).toBeHidden();
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(4);
    await page.getByRole("button", { name: "Check their reply" }).click();
    await expect(page.getByRole("heading", { name: "You said 4 things. Their reply has 2." })).toBeVisible();
    await expect(page.getByText("Not found", { exact: true })).toBeVisible();
    await expect(page.getByText("Please read the rest yourself.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Send to WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=Thank%20you/);
    expect(await fits(page)).toBe(true);
    expect(calls).toEqual([]);
  });

  test("your own text works with no key, a fact can be fixed, and a wrong fix is refused", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Use my own text" }).click();
    await page.getByLabel("Your message", { exact: true }).fill("Paid Rs 899 for order AB-77120. Please refund it by 5 January.");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByText("our own rules did this check")).toBeVisible();
    await page.getByRole("button", { name: /^Fix Amount/ }).click();
    const amount = page.getByRole("textbox", { name: "Amount" });
    await amount.fill("lots");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("We can’t read an amount here.")).toBeVisible();
    await amount.fill("₹999");
    await page.getByRole("button", { name: "Save" }).click();
    await page.getByLabel("Their reply", { exact: true }).fill("Order AB-77120: ₹799 will be refunded by 5 January.");
    await page.getByRole("button", { name: "Check their reply" }).click();
    await expect(page.getByText("Changed", { exact: true })).toBeVisible();
    expect(await fits(page)).toBe(true);
  });

  test("when the free AI is resting, the rules answer, the page counts down, and no request is sent", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/facts", (route) => {
      calls++;
      return route.fulfill({ json: calls === 1 ? { mode: "basic", waitSeconds: 4 } : { mode: "ai", facts: [{ type: "amount", quote: "₹4,999" }, { type: "request", quote: "Please refund it" }] } });
    });
    await own(page, "I paid ₹4,999. Please refund it.");
    await expect(page.getByText(/The free AI is resting.*back in [1234] seconds/)).toBeVisible();
    await page.getByRole("button", { name: "Your message", exact: true }).click();
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByText(/The free AI is resting/)).toBeVisible();
    expect(calls).toBe(1);
    await expect(page.getByText("The AI is ready again")).toBeVisible();
    await page.getByRole("button", { name: "Your message", exact: true }).click();
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByText(/The AI read it too/)).toBeVisible();
    expect(calls).toBe(2);
  });

  test("the rules' facts show while the AI is still reading, and its answer never replaces the user's changes", async ({ page }) => {
    let answer = () => {};
    const held = new Promise<void>((done) => { answer = done; });
    await page.route("**/api/facts", async (route) => {
      await held;
      await route.fulfill({ json: { mode: "ai", facts: [{ type: "amount", quote: "₹400" }] } });
    });
    await own(page, "I paid ₹8,900 and ₹400 for order KH-48213. Please refund it.");
    await expect(page.getByText("The AI is reading your text too")).toBeVisible();
    const order = page.getByRole("checkbox", { name: /KH-48213/ });
    await order.uncheck();
    answer();
    await expect(page.getByText("We kept yours")).toBeVisible();
    await expect(order).not.toBeChecked();
    await page.getByRole("button", { name: "Use the AI’s list" }).click();
    await expect(order).toBeChecked();
    await expect(page.getByRole("checkbox", { name: /₹400/ })).toBeChecked();
  });

  test("the result waits only for the request, the user can stop waiting, and a late answer is dropped", async ({ page }) => {
    let answer = () => {};
    const held = new Promise<void>((done) => { answer = done; });
    await page.route("**/api/facts", (route) => route.fulfill({ json: { mode: "basic" } }));
    await page.route("**/api/request-check", async (route) => {
      await held;
      await route.fulfill({ json: { status: "kept", quote: "coupon" } }).catch(() => {});
    });
    await own(page, "Order KH-48213 for ₹4,999. Please refund the money.");
    await reply(page, "Order KH-48213 is noted. You will get a coupon.");
    await expect(page.getByText("The AI is looking for your request")).toBeVisible();
    await expect(page.locator("#check mark", { hasText: "₹4,999" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /You said 3 things/ })).toBeHidden();
    await page.getByRole("button", { name: "Show the result now" }).click();
    const score = page.getByRole("heading", { name: /You said 3 things/ });
    const before = await score.innerText();
    answer();
    await page.waitForTimeout(300);
    expect(await score.innerText()).toBe(before);
  });

  test("an unsure fact goes into the message only when the user marks it", async ({ page }) => {
    await page.route("**/api/**", (route) => route.fulfill({ json: { mode: "basic" } }));
    await own(page, "I paid ₹4,999 for order KH-48213.");
    await reply(page, "Order KH-48213: we got ₹49 and ₹99.");
    await expect(page.getByText("Not sure", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Send to WhatsApp" })).toBeHidden();
    await page.getByRole("checkbox", { name: /Add it to my message/ }).check();
    await expect(page.getByRole("link", { name: "Send to WhatsApp" })).toHaveAttribute("href", /4%2C999/);
  });

  test("copy, WhatsApp, a phone number and the original text", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
    const copied = () => page.evaluate(async () => (await navigator.clipboard.readText()).replaceAll("\r\n", "\n"));
    await page.goto("/");
    await page.getByRole("button", { name: "Find my facts" }).click();

    await page.getByText("No reply yet?").click();
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(page.getByText("Copied. You can paste it anywhere.")).toBeVisible();
    expect(await copied()).toMatch(/^Please confirm these points so nothing is missed:\n1\. Amount: ₹4,999\n/);

    await page.getByRole("button", { name: "Check their reply" }).click();
    const send = page.getByRole("link", { name: "Send to WhatsApp" });
    const [chat] = await Promise.all([context.waitForEvent("page"), send.click()]);
    const text = new URL(chat.url()).searchParams.get("text")!;
    expect(text).toMatch(/^Thank you for your reply\./);
    await chat.close();
    await expect(page.getByText("Copied. Now choose the chat where you complained")).toBeVisible();
    expect(await copied()).toBe(text);

    await page.getByText("More ways to send").click();
    const number = page.getByLabel("Their WhatsApp number, if you know it");
    await number.fill("12345");
    await expect(page.getByText("This is not a full phone number")).toBeVisible();
    await expect(send).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
    await number.fill("98765 43210");
    await expect(send).toHaveAttribute("href", /^https:\/\/wa\.me\/919876543210\?text=/);
    await page.getByRole("button", { name: "Send my full original text instead" }).click();
    await expect(send).toHaveAttribute("href", /text=Hi%2C%20I%20returned/);
    expect(await fits(page)).toBe(true);
  });

  test("when the browser blocks copying, the page never says Copied", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) } }));
    await page.goto("/");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await page.getByRole("button", { name: "Check their reply" }).click();
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(page.getByText("Your browser did not let us copy.")).toBeVisible();
    await expect(page.getByText(/^Copied/)).toHaveCount(0);
  });

  test("long Hindi text fits, and text with no facts gets a kind answer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Use my own text" }).click();
    await page.getByLabel("Your message", { exact: true }).fill(("मेरा ₹४,९९९ का रिफंड १२ दिसंबर तक नहीं आया। " + "x".repeat(3000)).slice(0, 3000));
    await page.getByRole("button", { name: "Find my facts" }).click();
    await page.getByLabel("Their reply", { exact: true }).fill("ठीक है, " + "y".repeat(500));
    await page.getByRole("button", { name: "Check their reply" }).click();
    await expect(page.getByText("Not found", { exact: true }).first()).toBeVisible();
    expect(await fits(page)).toBe(true);
    await page.getByRole("button", { name: "Your message", exact: true }).click();
    await page.getByLabel("Your message", { exact: true }).fill("Hello there");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByRole("heading", { name: "We found no facts here" })).toBeVisible();
  });

  test("with AI off, no text leaves the browser, also after a refresh", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (q) => { if (q.method() === "POST") calls.push(`${new URL(q.url()).pathname} ${q.postData()}`); });
    await page.goto("/");
    await page.getByRole("switch", { name: /AI help/ }).click();
    await page.reload();
    await expect(page.getByRole("switch", { name: /AI help is off/ })).not.toBeChecked();
    await page.getByRole("button", { name: "Use my own text" }).click();
    await page.getByLabel("Your message", { exact: true }).fill("Order KH-48213 for ₹4,999. Please refund the money.");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByText("AI is off. Your text stays in this browser.")).toBeVisible();
    await reply(page, "Order KH-48213 is noted.");
    await expect(page.getByRole("heading", { name: /You said 3 things/ })).toBeVisible();
    await expect(page.getByText("AI is off. Your text stays in this browser.")).toBeVisible();
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    // Only the counter: one word each, with no text.
    for (const call of calls) expect(call).toMatch(/^\/api\/event \{"event":"(check_finished|correction_copied)"\}$/);
    expect(calls[0]).toBe('/api/event {"event":"check_finished"}');
  });

  for (const kind of KINDS)
    test(`the ${kind} sample gives the saved result with AI off and sends nothing`, async ({ page }) => {
      const calls: string[] = [];
      page.on("request", (q) => { if (q.method() === "POST") calls.push(q.url()); });
      await page.goto("/");
      await page.getByRole("switch", { name: /AI help/ }).click();
      await page.getByLabel("What are you checking?").selectOption(kind);
      await page.getByRole("button", { name: "Find my facts" }).click();
      await page.getByRole("button", { name: /^Check (their|my|the)/ }).click();
      await expect(page.getByRole("heading", { name: SAMPLES[kind].headline })).toBeVisible();
      for (const { quote, sumOf } of SAMPLES[kind].added) await expect(page.getByText(`${quote} equals ${sumOf!.join(" + ")}. They may have been added together.`)).toBeVisible();
      await expect(page.getByText("We tested this on complaints only.")).toBeVisible({ visible: kind !== "complaint" });
      expect(await fits(page)).toBe(true);
      expect(calls).toEqual([]);
    });

  test("a new ticket number is listed and does not change the score", async ({ page }) => {
    await own(page, "Order KH-48213 for ₹4,999.");
    await reply(page, "Order KH-48213 for ₹4,999. Your ticket number is TKT-90077.");
    await expect(page.getByRole("heading", { name: "You said 2 things. Their reply has 2." })).toBeVisible();
    await expect(page.getByText("TKT-90077 (reference number)")).toBeVisible();
    await expect(page.getByText("All your facts are there.")).toBeVisible();
  });

  test("polite, firm and only the facts", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await page.getByRole("button", { name: "Check their reply" }).click();
    const send = page.getByRole("link", { name: "Send to WhatsApp" });
    await page.getByRole("radio", { name: "Polite" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(send).toHaveAttribute("href", /text=Your%20reply%20does%20not%20match/);
    await page.getByText("Only the facts", { exact: true }).click();
    await expect(send).toHaveAttribute("href", /text=Please%20also%20include/);
    expect(await fits(page)).toBe(true);
  });

  test("a missed fact can be added, and the kind can change without losing the text", async ({ page }) => {
    await own(page, "Hello, thanks for the call.");
    await expect(page.getByRole("heading", { name: "We found no facts here" })).toBeVisible();
    await page.getByText("Add a fact we missed").click();
    const words = page.getByLabel("The fact", { exact: true });
    await words.fill("lots");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByText("We can’t read an amount here.")).toBeVisible();
    await words.fill("₹750");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("checkbox", { name: /₹750/ })).toBeChecked();
    await page.getByRole("button", { name: "Your message", exact: true }).click();
    await page.getByLabel("What are you checking?").selectOption("summary");
    await expect(page.getByLabel("The original", { exact: true })).toHaveValue("Hello, thanks for the call.");
  });

  test("nothing you paste breaks the page: empty, rubbish, too long, code and more than 8 facts", async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("dialog", (d) => { problems.push(d.message()); void d.dismiss(); });
    await page.goto("/");
    await page.getByRole("button", { name: "Use my own text" }).click();
    const text = page.getByLabel("Your message", { exact: true });
    const find = page.getByRole("button", { name: "Find my facts" });
    for (const empty of ["", "   \n "]) {
      await text.fill(empty);
      await expect(find).toBeDisabled();
    }
    await text.fill("Refund ₹500. " + "a".repeat(5000));
    await expect(page.getByText("This text has 5,013 characters.")).toBeVisible();
    await expect(find).toBeDisabled();
    for (const rubbish of ["asdf;;;///\\\\ %%% {{}} 😀😀", "<img src=x onerror=alert(1)><script>alert(1)</script> ₹900", "﷽".repeat(200), "₹".repeat(3000), "9".repeat(3000)]) {
      await text.fill(rubbish);
      await find.click();
      await expect(page.getByText("Add a fact we missed")).toBeVisible();
      expect(await fits(page)).toBe(true);
      await page.getByRole("button", { name: "Your message", exact: true }).click();
    }
    await page.getByLabel("What are you checking?").selectOption("summary");
    await page.getByLabel("The original", { exact: true }).fill(Array.from({ length: 12 }, (_, i) => `Item ${i + 1} costs ₹${(i + 1) * 110}.`).join(" "));
    await find.click();
    await expect(page.getByText("We found 12 facts and ticked 8 of them.")).toBeVisible();
    expect(problems).toEqual([]);
  });

  test("the page is protected, and its rules block nothing it needs", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
    const headers = (await page.goto("/"))!.headers();
    expect(headers["content-security-policy"]).toContain("connect-src 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-powered-by"]).toBeUndefined();
    await page.getByRole("button", { name: "Find my facts" }).click();
    expect(problems).toEqual([]);
  });

  test("a card opens the checker with its own sample and its own warning", async ({ page }) => {
    await page.goto("/");
    for (const [card, find] of [["An AI summary", "Check the summary"], ["A forwarded notice", "Check the forward"], ["A support note", "Check my note"], ["A price quote", "Check the new version"]] as const) {
      await page.getByRole("link", { name: card }).click();
      await page.getByRole("button", { name: "Find my facts" }).click();
      await page.getByRole("button", { name: find }).click();
      await expect(page.getByText("Do not use it for medical or legal documents.")).toBeVisible();
      expect(await fits(page)).toBe(true);
    }
  });

  test("save or share: the line, the reminder, the card and the file for Irys, all without a request", async ({ page }) => {
    const calls: string[] = [];
    const next = new Date();
    next.setDate(next.getDate() + 20);
    const day = next.toLocaleDateString("en-IN", { day: "numeric", month: "long" });
    await own(page, `Order KH-48213. Your agent promised ₹4,999 back by ${day} ${next.getFullYear()}. Please refund it. Call me on 98765 43210.`);
    await reply(page, "Order KH-48213 noted.");
    page.on("request", (r) => { if (r.url().includes("/api/")) calls.push(r.url()); });
    await page.getByText("Save or share this check").click();
    await expect(page.getByText(new RegExp(`^₹4,999 \\| by ${day} ${next.getFullYear()} \\| KH-48213 \\| `))).toBeVisible();
    const saved = async (name: string | RegExp) => {
      const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name }).click()]);
      return { name: file.suggestedFilename(), data: readFileSync(await file.path()) };
    };
    const reminder = await saved(`Remind me on ${day}`);
    expect(reminder.name).toBe("kahasuna-reminder.ics");
    expect(reminder.data.toString()).toContain("SUMMARY:Check: was my complaint resolved?");
    expect(reminder.data.toString()).not.toContain("4,999");
    const card = await saved("Picture with the score");
    expect([card.name, card.data.subarray(1, 4).toString(), card.data.readUInt32BE(16)]).toEqual(["kahasuna-card.png", "PNG", 1080]);
    const irys = await saved("File for Irys");
    expect(irys.name).toMatch(/^kahasuna-[0-9a-f]{8}\.json$/);
    const board = JSON.parse(irys.data.toString());
    expect([board.entries.length, board.documents.length]).toEqual([8, 2]);
    expect(irys.data.toString()).not.toMatch(/48213|98765/);
    await expect(page.getByText("The Irys file is in your downloads.")).toBeVisible();
    expect(await fits(page)).toBe(true);
    expect(calls).toEqual([]);
  });

  test("the game: five rounds, the right answers, and only one word is counted", async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/")) sent.push(r.postData() ?? ""); });
    await page.goto("/");
    const game = page.locator("#game");
    const answers = ["The amount", "Nothing is lost", "The promised date", "The amount", "The promised date"]; // the first one is wrong on purpose
    for (const [i, name] of answers.entries()) {
      await expect(game.getByText(`Round ${i + 1} of 5`)).toBeVisible();
      await expect(game.getByText("Made-up complaint. Real AI note from our test.")).toBeVisible();
      await game.getByRole("button", { name }).click();
      await expect(game.getByText(i ? "Right." : "Not this time. The answer: the reference number.")).toBeVisible();
      if (i === 3) await expect(game.getByText("The AI added the ₹400 locker card.")).toBeVisible();
      expect(await fits(page)).toBe(true);
      await game.getByRole("button", { name: i < 4 ? "Next round" : "See my score" }).click();
    }
    await expect(game.getByText("You got 4 of 5.")).toBeVisible();
    expect(sent).toEqual(["game_wrong", "game_right", "game_right", "game_right", "game_right"].map((event) => JSON.stringify({ event })));
    await game.getByRole("button", { name: "Play again" }).click();
    await expect(game.getByText("Round 1 of 5")).toBeVisible();
  });

  test("where did it break: the sample, your own messages, and nothing is sent", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/")) calls.push(r.url()); });
    await page.goto("/");
    const part = page.locator("#trail");
    await part.getByRole("button", { name: "Find where it broke" }).click();
    await expect(part.getByText("Changed in message 4: “₹9,300”.")).toBeVisible();
    await part.getByRole("button", { name: "Use my own messages" }).click();
    await expect(part.getByRole("button", { name: "Find where it broke" })).toBeDisabled();
    await part.getByLabel("1. The first message").fill("Pay ₹500 by 5 January. Ref AB-77120.");
    await part.getByLabel("2. Message 2").fill("Pay ₹500 soon.");
    await part.getByRole("button", { name: "Add a message" }).click();
    await part.getByLabel("3. Message 3").fill("Pay ₹700. Ref AB-77120.");
    await part.getByRole("button", { name: "Find where it broke" }).click();
    await expect(part.getByText("Changed in message 3: “₹700”.")).toBeVisible();
    await expect(part.getByText("Not found in message 2. It is back in message 3.")).toBeVisible();
    await part.getByRole("button", { name: "Remove message 3" }).click();
    await expect(part.getByRole("textbox")).toHaveCount(2);
    expect(await fits(page)).toBe(true);
    expect(calls).toEqual([]);
  });

  test("the tested sentence can be copied", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("button", { name: "Copy the sentence" }).click();
    await expect(page.locator("#research").getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Keep every amount, date, reference number and request.");
  });

  test("a shared link has a title, a line and a picture", async ({ page, request }) => {
    await page.goto("/");
    const of = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute("content");
    expect(await of("title")).toBe("Kahasuna: you said it. Did they hear it?");
    expect(await of("url")).toBe("https://kahasuna.vercel.app");
    const picture = new URL((await of("image"))!);
    expect(picture.origin).toBe("https://kahasuna.vercel.app");
    const file = await request.get(picture.pathname);
    expect([file.status(), file.headers()["content-type"], (await file.body()).length < 300_000]).toEqual([200, "image/png", true]);
  });

  test("the whole sample works with only the keyboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Find my facts" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Is this what matters?" })).toBeVisible();
    await page.keyboard.press("Tab"); // the card has the focus, so the first Tab is inside it
    expect(await page.evaluate(() => !!document.activeElement?.closest("[data-card]"))).toBe(true);
    await page.getByRole("button", { name: "Check their reply" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Send to WhatsApp" })).toBeVisible();
  });
});
