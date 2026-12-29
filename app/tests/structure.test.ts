import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const files = (dir: string) =>
  readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => ({ name: f, text: readFileSync(new URL(`../${dir}/${f.replaceAll("\\", "/")}`, import.meta.url), "utf8") }));

test("the engine uses no React, no Next.js, no AI and no network", () => {
  for (const { name, text } of files("src/engine")) {
    for (const [, from] of text.matchAll(/from "([^"]+)"/g)) expect(from, name).toMatch(/^\.\/[a-z]+$/);
    expect(text, name).not.toMatch(/\bfetch\(|localStorage|console\./);
  }
});

test("no secret is made public, and the held-out complaints are never used", () => {
  for (const { name, text } of files("src")) expect(text, name).not.toMatch(/NEXT_PUBLIC_|held_out|console\./);
});

test("the browser saves two small choices and never a text", () => {
  const saved = files("src").flatMap(({ text }) => [...text.matchAll(/(?:local|session)Storage\.setItem\([^)]*\)/g)].map((m) => m[0]));
  expect(saved.sort()).toEqual(['localStorage.setItem(KEY, "1")', 'sessionStorage.setItem("intro", "1")']);
  for (const { name, text } of files("src")) expect(text, name).not.toMatch(/indexedDB|document\.cookie/);
});
