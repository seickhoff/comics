import { HALF } from "./arithmetic";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A cover's four corners, in reading order around it: top left, top right, bottom right, bottom left. */
export type Quad = readonly [Point, Point, Point, Point];

export interface Size {
  readonly width: number;
  readonly height: number;
}

interface Move {
  readonly index: number;
  readonly to: Point;
}

/** Each corner with the one after it, all the way round. */
export function sidesOf([topLeft, topRight, bottomRight, bottomLeft]: Quad): readonly (readonly [Point, Point])[] {
  return [
    [topLeft, topRight],
    [topRight, bottomRight],
    [bottomRight, bottomLeft],
    [bottomLeft, topLeft],
  ];
}

export function distance(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

/** How big the cover is in the photo, from the average of its opposite sides. */
export function sizeOf(quad: Quad): Size {
  const [top, right, bottom, left] = sidesOf(quad).map(([from, to]) => distance(from, to));
  return { width: average(top, bottom), height: average(left, right) };
}

/** The same outline with the picture inside turned a quarter clockwise. */
export function turnClockwise([topLeft, topRight, bottomRight, bottomLeft]: Quad): Quad {
  return [bottomLeft, topLeft, topRight, bottomRight];
}

/** Covers are taller than they are wide, so one lying on its side is turned up. */
export function standUp(quad: Quad): Quad {
  const { width, height } = sizeOf(quad);
  return width > height ? turnClockwise(quad) : quad;
}

export function moveCorner(quad: Quad, { index, to }: Move): Quad {
  const [topLeft, topRight, bottomRight, bottomLeft] = quad.map((corner, at) => (at === index ? to : corner));
  return [topLeft, topRight, bottomRight, bottomLeft];
}

export function scaleQuad(quad: Quad, factor: number): Quad {
  const scale = ({ x, y }: Point) => ({ x: x * factor, y: y * factor });
  const [topLeft, topRight, bottomRight, bottomLeft] = quad;
  return [scale(topLeft), scale(topRight), scale(bottomRight), scale(bottomLeft)];
}

/** Whether the corners still make a shape that can be flattened, with no side crossing another. */
export function isConvex(quad: Quad): boolean {
  const sides = sidesOf(quad);
  const turns = sides.map(([from, to], index) => turnAt({ from, to, next: sides[(index + 1) % sides.length][1] }));
  return turns.every((turn) => turn > 0);
}

export function areaOf(quad: Quad): number {
  return sidesOf(quad).reduce((sum, [from, to]) => sum + (from.x * to.y - to.x * from.y), 0) * HALF;
}

function turnAt({ from, to, next }: { from: Point; to: Point; next: Point }): number {
  return (to.x - from.x) * (next.y - to.y) - (to.y - from.y) * (next.x - to.x);
}

function average(one: number, other: number): number {
  return (one + other) * HALF;
}
