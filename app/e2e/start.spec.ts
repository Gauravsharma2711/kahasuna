import { expect, test } from "@playwright/test";

test("the start page opens and fits the screen", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Kahasuna" })).toBeVisible();
  await expect(page.getByText("AI rewrote it. Did your facts survive?")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(problems).toEqual([]);
});
