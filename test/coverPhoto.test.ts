import { describe, expect, it } from "vitest";
import { cutOut, startCoverPhoto, turned, withCornerAt } from "../src/covers/domain/coverPhoto";
import { blankImage, CHANNELS, type PixelImage } from "../src/covers/domain/pixels";
import { distance, isConvex, type Point, type Quad } from "../src/covers/domain/quad";

type Color = readonly [number, number, number];
const TABLE: Color = [205, 200, 190];
const INK: Record<string, Color> = {
  red: [200, 30, 40],
  blue: [30, 60, 170],
  yellow: [240, 210, 40],
  black: [20, 20, 25],
};
/** Tilted and turned, as a hand-held photo is. */
const LYING: Quad = [
  { x: 150, y: 110 },
  { x: 610, y: 150 },
  { x: 570, y: 850 },
  { x: 90, y: 790 },
];

/** A comic with a different color in each quarter, on a table. */
function photoOf(corners: Quad): PixelImage {
  const photo = blankImage(750, 1000);
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const isBeyond = (from: Point, to: Point, at: Point) =>
    (to.x - from.x) * (at.y - from.y) - (to.y - from.y) * (at.x - from.x) >= 0;
  const middle = (one: Point, other: Point) => ({ x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 });
  const isInside = (at: Point) => corners.every((from, index) => isBeyond(from, corners[(index + 1) % 4], at));
  const colorAt = (at: Point): Color => {
    if (!isInside(at)) return TABLE;
    const isRight = !isBeyond(middle(topLeft, topRight), middle(bottomLeft, bottomRight), at);
    const isLower = isBeyond(middle(topLeft, bottomLeft), middle(topRight, bottomRight), at);
    if (isLower) return isRight ? INK.black : INK.yellow;
    return isRight ? INK.blue : INK.red;
  };
  for (let y = 0; y < photo.height; y++) {
    for (let x = 0; x < photo.width; x++) {
      photo.data.set([...colorAt({ x: x + 0.5, y: y + 0.5 }), 255], (y * photo.width + x) * CHANNELS.count);
    }
  }
  return photo;
}

/** The colors in the four quarters of a picture, in reading order. */
function quartersOf({ width, height, data }: PixelImage): number[][] {
  const at = (x: number, y: number) => {
    const start = (Math.floor(y * height) * width + Math.floor(x * width)) * CHANNELS.count;
    return [...data.slice(start, start + 3)];
  };
  return [at(0.25, 0.25), at(0.75, 0.25), at(0.25, 0.75), at(0.75, 0.75)];
}

describe("a cover photo", () => {
  const photo = photoOf(LYING);
  const started = startCoverPhoto(photo);

  it("has the cover's corners found to within two pixels", () => {
    expect(started.isSure).toBe(true);
    started.corners.forEach((corner, index) => expect(distance(corner, LYING[index])).toBeLessThan(2));
  });

  it("is straightened, with none of the table left at its edges", () => {
    const cover = cutOut(started);
    expect(quartersOf(cover)).toEqual([INK.red, INK.blue, INK.yellow, INK.black]);
    expect(cover.height).toBeGreaterThan(cover.width);
    const inset = (cover.width * 3 + 3) * CHANNELS.count;
    expect([...cover.data.slice(inset, inset + 3)]).toEqual(INK.red);
  });

  it("turns a quarter clockwise at a time", () => {
    expect(quartersOf(cutOut(turned(started)))).toEqual([INK.yellow, INK.red, INK.black, INK.blue]);
  });

  it("is stood up when the comic lies on its side", () => {
    const sideways: Quad = [
      { x: 60, y: 300 },
      { x: 700, y: 300 },
      { x: 700, y: 720 },
      { x: 60, y: 720 },
    ];
    const cover = cutOut(startCoverPhoto(photoOf(sideways)));
    expect(cover.height).toBeGreaterThan(cover.width);
  });

  it("asks for the corners when there is no comic to see", () => {
    const table = blankImage(300, 400);
    table.data.fill(180);
    const blank = startCoverPhoto(table);
    expect(blank.isSure).toBe(false);
    expect(isConvex(blank.corners)).toBe(true);
  });

  it("keeps a dragged corner inside the photo, and never folds the cover over", () => {
    expect(withCornerAt(started, { index: 0, to: { x: -50, y: -50 } }).corners[0]).toEqual({ x: 0, y: 0 });
    expect(withCornerAt(started, { index: 0, to: { x: 700, y: 950 } })).toBe(started);
  });
});
