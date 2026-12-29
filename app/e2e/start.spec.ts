import { expect, test, type Page } from "@playwright/test";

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
