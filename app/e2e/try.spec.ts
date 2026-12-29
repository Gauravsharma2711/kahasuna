import { expect, test } from "@playwright/test";
import { SAMPLES } from "../src/data/samples";

// The key is empty in this test server, so this is the app with no AI.
test("the engine works in a browser with no key", async ({ page }) => {
  await page.goto("/try");
  const { original, rewrite } = SAMPLES.complaint;
  await page.getByLabel("1. The original message").fill(original);
  await page.getByRole("button", { name: "Find facts" }).click();
  await expect(page.getByRole("heading", { name: "Facts found (without AI)" })).toBeVisible();
  for (const fact of ["₹4,999", "by 12 December", "KH-48213", "refund the money to my bank account"]) await expect(page.getByRole("listitem").filter({ hasText: fact })).toBeVisible();
  await page.getByLabel("2. The reply or rewritten version").fill(rewrite);
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("heading", { name: "You said 4 things. Their reply has 2." })).toBeVisible();
  await expect(page.getByText("✗ Not found: by 12 December")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("long text and Hindi do not break the page, and AI off makes no AI call", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/")) calls.push(r.url()); });
  await page.goto("/try");
  await page.getByLabel("Use AI").uncheck();
  await page.getByLabel("1. The original message").fill(("मेरा ₹४,९९९ का रिफंड १२ दिसंबर तक नहीं आया। " + "x".repeat(3000)).slice(0, 3000));
  await page.getByRole("button", { name: "Find facts" }).click();
  await expect(page.getByText("₹४,९९९").last()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(calls).toEqual([]);
});

test("when the free AI limit is used up, the rules answer and a countdown shows when the AI is back", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/facts", (route) => {
    calls++;
    return route.fulfill({ json: calls === 1 ? { mode: "basic", waitSeconds: 3 } : { mode: "ai", facts: [{ type: "amount", quote: "₹4,999" }] } });
  });
  await page.goto("/try");
  await page.getByLabel("1. The original message").fill("I paid ₹4,999. Please refund it.");
  const find = page.getByRole("button", { name: "Find facts" });
  await find.click();
  await expect(page.getByRole("heading", { name: "Facts found (without AI)" })).toBeVisible();
  await expect(page.getByText(/The AI is back in [123] seconds/)).toBeVisible();
  await find.click(); // during the cooldown the button works, but no request is sent
  await expect(page.getByRole("listitem").filter({ hasText: "₹4,999" }).first()).toBeVisible();
  expect(calls).toBe(1);
  await expect(page.getByText("The AI is ready again.")).toBeVisible();
  await find.click();
  await expect(page.getByRole("heading", { name: "Facts found (with AI)" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
