import { HALF, square } from "./arithmetic";
import { RIGHT_ANGLE, SCORE, SHAPE, SIDES } from "./detection.constants";
import type { EdgeMap } from "./edges";
import { angleBetween, crossingOf, type Line } from "./lines";
import { areaOf, distance, isConvex, sidesOf, sizeOf, type Point, type Quad } from "./quad";

export interface Outline {
  readonly corners: Quad;
  readonly score: number;
}

type Pair = readonly [Line, Line];

/** The four lines that look most like the edge of one cover. */
export function findOutline(edges: EdgeMap, lines: readonly Line[]): Outline | undefined {
  const pairs = oppositeSides(edges, lines);
  let best: Outline | undefined;
  pairs.forEach((pair, index) => {
    for (const other of pairs.slice(index + 1)) {
      const corners = cornersOf(pair, other);
      if (!corners || !fits(edges, corners)) continue;
      const promise = promiseOf(edges, corners);
      if (promise <= (best?.score ?? 0)) continue;
      const score = promise * supportOf(edges, corners);
      if (score > (best?.score ?? 0)) best = { corners, score };
    }
  });
  return best;
}

function oppositeSides({ width, height }: EdgeMap, lines: readonly Line[]): Pair[] {
  const center = { x: width * HALF, y: height * HALF };
  const minGap = Math.min(width, height) * SIDES.minGap;
  const pairs = lines.flatMap((one, index) => lines.slice(index + 1).map((other): Pair => [one, other]));
  return pairs.filter(([one, other]) => {
    if (angleBetween(one, other) > SIDES.maxLean) return false;
    return gapBetween({ one, other, center }) >= minGap;
  });
}

/** How far apart two nearly parallel lines are, measured through the middle of the photo. */
function gapBetween({ one, other, center }: { one: Line; other: Line; center: Point }): number {
  const crossing = (line: Line) => crossingOf(line, acrossFrom({ line: one, center }));
  return distance(crossing(one), crossing(other));
}

function acrossFrom({ line, center }: { line: Line; center: Point }): Line {
  const radians = ((line.degrees + RIGHT_ANGLE) * Math.PI) / (RIGHT_ANGLE + RIGHT_ANGLE);
  const facing = { x: Math.cos(radians), y: Math.sin(radians) };
  return { degrees: line.degrees + RIGHT_ANGLE, distance: center.x * facing.x + center.y * facing.y };
}

function cornersOf([a, c]: Pair, [b, d]: Pair): Quad | undefined {
  const isSquare = [a, c].every((side) =>
    [b, d].every((next) => angleBetween(side, next) > RIGHT_ANGLE - SIDES.maxSkew)
  );
  if (!isSquare) return undefined;
  return clockwise([crossingOf(a, b), crossingOf(b, c), crossingOf(c, d), crossingOf(d, a)]);
}

/** The same corners in reading order, starting from the one nearest the photo's top left. */
function clockwise(quad: Quad): Quad {
  const [one, two, three, four] = quad;
  const turned: Quad = areaOf(quad) > 0 ? quad : [one, four, three, two];
  const reach = turned.map(({ x, y }) => x + y);
  const first = reach.indexOf(Math.min(...reach));
  const [topLeft, topRight, bottomRight, bottomLeft] = [...turned.slice(first), ...turned.slice(0, first)];
  return [topLeft, topRight, bottomRight, bottomLeft];
}

function fits({ width, height }: EdgeMap, corners: Quad): boolean {
  const overhang = Math.max(width, height) * SIDES.overhang;
  const isInside = ({ x, y }: Point) =>
    x >= -overhang && y >= -overhang && x <= width + overhang && y <= height + overhang;
  return corners.every(isInside) && isConvex(corners);
}

/** The best score an outline can reach, from its shape and size alone. */
function promiseOf(edges: EdgeMap, corners: Quad): number {
  const share = areaOf(corners) / (edges.width * edges.height);
  return likelyShape(corners) * share ** SCORE.area;
}

function supportOf(edges: EdgeMap, corners: Quad): number {
  const sides = sidesOf(corners).map(([from, to]) => supportFor({ edges, from, to }));
  const average = sides.reduce((sum, side) => sum + side, 0) / sides.length;
  return Math.min(...sides) * SCORE.weakest + average * (1 - SCORE.weakest);
}

/** 1 for the proportions of a comic, whichever way it lies, and less the further it is from them. */
function likelyShape(corners: Quad): number {
  const { width, height } = sizeOf(corners);
  const ratio = Math.min(width, height) / Math.max(width, height);
  return Math.exp(-square((ratio - SHAPE.usual) / SHAPE.spread));
}

/** The share of a side that has an edge running along it. */
function supportFor({ edges, from, to }: { edges: EdgeMap; from: Point; to: Point }): number {
  const length = distance(from, to);
  const facing = { x: (from.y - to.y) / length, y: (to.x - from.x) / length };
  let support = 0;
  for (let sample = 0; sample < SIDES.samples; sample++) {
    const along = (sample + HALF) / SIDES.samples;
    const at = { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
    support += edgeNear({ edges, at, facing });
  }
  return support / SIDES.samples;
}

function edgeNear({ edges, at, facing }: { edges: EdgeMap; at: Point; facing: Point }): number {
  let strongest = 0;
  for (const step of SIDES.beside) {
    const x = Math.round(at.x + facing.x * step);
    const y = Math.round(at.y + facing.y * step);
    if (x < 0 || y < 0 || x >= edges.width || y >= edges.height) continue;
    const pixel = y * edges.width + x;
    const alignment = Math.abs(edges.across[pixel] * facing.x + edges.down[pixel] * facing.y);
    if (alignment >= SIDES.alignment) strongest = Math.max(strongest, edges.strength[pixel]);
  }
  return strongest;
}
