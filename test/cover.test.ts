import { describe, expect, it } from "vitest";
import { coverPath, dropStaleCover } from "../src/comics/domain/cover";
import { generateBulkComics } from "../src/utils/bulkComicGenerator";
import { normalizeComicBook } from "../src/utils/normalizeComicBook";
import { comic } from "./support/fakes";

describe("covers", () => {
  const before = comic({ title: "Thor", issue: "337", coverId: "38000" });

  it("stay with the comic when other details change", () => {
    expect(dropStaleCover({ before, after: { ...before, year: "1983" } }).coverId).toBe("38000");
  });

  it("are dropped when the comic becomes another issue", () => {
    expect(dropStaleCover({ before, after: { ...before, issue: "338" } }).coverId).toBeUndefined();
  });

  it("survive loading a collection", () => {
    expect(normalizeComicBook(before).coverId).toBe("38000");
  });

  it("stay when they are the person's own photo, even if the issue number is corrected", () => {
    const photographed = { ...before, coverId: "photo-1" };
    expect(dropStaleCover({ before: photographed, after: { ...photographed, issue: "338" } }).coverId).toBe("photo-1");
  });

  it("are given to one comic, not to every issue of a run", () => {
    const base = comic({ month: "01", coverId: "photo-1" });
    const { comics = [] } = generateBulkComics(base, "1", "3");
    expect(comics.map(({ coverId }) => coverId)).toEqual([undefined, undefined, undefined]);
  });

  it("are asked for by number", () => {
    expect(coverPath("38000")).toBe("/api/covers/38000");
  });
});
