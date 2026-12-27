import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const MOBILE_STYLES = new URL("../src/styles/mobile.css", import.meta.url);
const THEME = new URL("../src/styles/theme.css", import.meta.url);
const RAW_VALUE = /#[\da-f]{3,8}\b|rgba?\(|\d(px|rem|em|vh|ms|s)\b|(z-index|font-weight): *\d/i;

const linesOf = (file: URL) => readFileSync(file, "utf8").split("\n");

it("names every color, size, layer and duration in the theme", () => {
  const raw = linesOf(MOBILE_STYLES).filter((line) => line.trim().endsWith(";") && RAW_VALUE.test(line));
  expect(raw).toEqual([]);
});

it("uses only tokens that the theme defines", () => {
  const defined = new Set(readFileSync(THEME, "utf8").match(/--[\w-]+(?=:)/g));
  const used = readFileSync(MOBILE_STYLES, "utf8").match(/(?<=var\()--[\w-]+/g) ?? [];
  expect(used.filter((token) => !defined.has(token))).toEqual([]);
});
