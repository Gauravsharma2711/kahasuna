import { expect, test, type Page } from "@playwright/test";

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const intro = (page: Page) => page.getByRole("region", { name: "Opening animation" });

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

  test("when the free AI is resting, the page says so and counts down", async ({ page }) => {
    await page.route("**/api/facts", (route) => route.fulfill({ json: { mode: "basic", waitSeconds: 3 } }));
    await page.goto("/");
    await page.getByRole("button", { name: "Use my own text" }).click();
    await page.getByLabel("Your message", { exact: true }).fill("I paid ₹4,999. Please refund it.");
    await page.getByRole("button", { name: "Find my facts" }).click();
    await expect(page.getByText(/The free AI is resting.*back in [123] seconds/)).toBeVisible();
    await expect(page.getByText("The AI is ready again")).toBeVisible();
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
