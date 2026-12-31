import { HALF, square } from "./arithmetic";
import { REFINING } from "./detection.constants";
import { CHANNELS, COLORS, type PixelImage } from "./pixels";
import { distance, sidesOf, type Point, type Quad } from "./quad";
import { weightOfStep } from "./shadow";

interface Side {
  readonly photo: PixelImage;
  readonly from: Point;
  readonly to: Point;
  /** How far to look on either side, in photo pixels. */
  readonly reach: number;
}

/** A line through a point, by the direction it runs in. */
interface Run {
  readonly through: Point;
  readonly along: Point;
}

/** Moves a rough outline onto the exact edge, measured in the photo at full size. */
export function refineCorners({ photo, corners, reach }: { photo: PixelImage; corners: Quad; reach: number }): Quad {
  const [top, right, bottom, left] = sidesOf(corners).map(([from, to]) => fitSide({ photo, from, to, reach }));
  return [meet(left, top), meet(top, right), meet(right, bottom), meet(bottom, left)];
}

function fitSide(side: Side): Run {
  const places = placesAlong(side);
  const changes = places.map((at) => changesNear({ ...side, at, facing: facingOf(side) }));
  let points = sharpestPoints({ side, places, changes, line: bestLine(changes) });
  let run = fitRun(points);
  for (let round = 0; round < REFINING.rounds; round++) {
    points = nearestTo(run, points);
    run = fitRun(points);
  }
  return run;
}

function facingOf({ from, to }: Side): Point {
  const length = distance(from, to);
  return { x: (from.y - to.y) / length, y: (to.x - from.x) / length };
}

function placesAlong({ from, to }: Side): Point[] {
  return Array.from({ length: REFINING.samples }, (_, sample) => {
    const along = REFINING.inset + ((1 - REFINING.inset - REFINING.inset) * sample) / (REFINING.samples - 1);
    return { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
  });
}

/** How much the color changes at each step from the outer limit to the inner one. */
function changesNear({ photo, at, facing, reach }: Side & { at: Point; facing: Point }): Float32Array {
  return Float32Array.from({ length: reach + reach + 1 }, (_, step) => {
    const offset = step - reach;
    return changeAcross({ photo, at: { x: at.x + facing.x * offset, y: at.y + facing.y * offset }, facing });
  });
}

/** Where a side starts and ends, in steps from the outer limit. */
interface Slant {
  readonly start: number;
  readonly end: number;
}

/** The straight line with an edge along the most of its length, however faint or loud the edge is. */
function bestLine(changes: readonly Float32Array[]): Slant {
  const steps = changes[0].length;
  let best = { start: 0, end: 0, support: 0 };
  for (let start = 0; start < steps; start++) {
    for (let end = 0; end < steps; end++) {
      const inward = (start + end) / (steps + steps);
      const support = supportAlong(changes, { start, end }) * (1 - REFINING.outward * inward);
      if (support > best.support) best = { start, end, support };
    }
  }
  return best;
}

function supportAlong(changes: readonly Float32Array[], { start, end }: Slant): number {
  const rise = (end - start) / (changes.length - 1);
  let support = 0;
  for (let sample = 0; sample < changes.length; sample++) {
    support += Math.min(1, changes[sample][Math.round(start + rise * sample)] / REFINING.clear);
  }
  return support;
}

interface Search {
  readonly side: Side;
  readonly places: readonly Point[];
  readonly changes: readonly Float32Array[];
  readonly line: Slant;
}

/** The place of the sharpest change close to the line, for each sample along the side. */
function sharpestPoints({ side, places, changes, line }: Search): Point[] {
  const facing = facingOf(side);
  return places.map(({ x, y }, sample) => {
    const middle = Math.round(line.start + ((line.end - line.start) * sample) / (places.length - 1));
    const offset = sharpestStep(changes[sample], middle) - side.reach;
    return { x: x + facing.x * offset, y: y + facing.y * offset };
  });
}

function sharpestStep(changes: Float32Array, middle: number): number {
  const last = Math.min(changes.length - 1, middle + REFINING.closeness);
  let sharpest = Math.max(0, middle - REFINING.closeness);
  for (let step = sharpest; step <= last; step++) if (changes[step] > changes[sharpest]) sharpest = step;
  return sharpest;
}

function changeAcross({ photo, at, facing }: { photo: PixelImage; at: Point; facing: Point }): number {
  const inside = COLORS.map(() => 0);
  const outside = COLORS.map(() => 0);
  for (let step = 0; step < REFINING.window; step++) {
    const away = step + HALF;
    for (const color of COLORS) {
      inside[color] += colorAt({ photo, x: at.x + facing.x * away, y: at.y + facing.y * away, color });
      outside[color] += colorAt({ photo, x: at.x - facing.x * away, y: at.y - facing.y * away, color });
    }
  }
  const change = COLORS.reduce<number>((sum, color) => sum + Math.abs(inside[color] - outside[color]), 0);
  return (change / REFINING.window) * weightOfStep(inside, outside);
}

function colorAt({ photo, x, y, color }: { photo: PixelImage; x: number; y: number; color: number }): number {
  const column = Math.min(Math.max(Math.floor(x), 0), photo.width - 1);
  const row = Math.min(Math.max(Math.floor(y), 0), photo.height - 1);
  return photo.data[(row * photo.width + column) * CHANNELS.count + color];
}

/** The straight line that passes closest to all the points. */
function fitRun(points: readonly Point[]): Run {
  const mean = (pick: (point: Point) => number) => points.reduce((sum, point) => sum + pick(point), 0) / points.length;
  const through = { x: mean(({ x }) => x), y: mean(({ y }) => y) };
  const xx = mean(({ x }) => square(x - through.x));
  const yy = mean(({ y }) => square(y - through.y));
  const xy = mean(({ x, y }) => (x - through.x) * (y - through.y));
  const angle = Math.atan2(xy + xy, xx - yy) * HALF;
  return { through, along: { x: Math.cos(angle), y: Math.sin(angle) } };
}

function nearestTo({ through, along }: Run, points: readonly Point[]): Point[] {
  const missBy = ({ x, y }: Point) => Math.abs((x - through.x) * along.y - (y - through.y) * along.x);
  const ranked = [...points].sort((one, other) => missBy(one) - missBy(other));
  return ranked.slice(0, Math.ceil(points.length * REFINING.kept));
}

function meet(one: Run, other: Run): Point {
  const scale = one.along.x * other.along.y - one.along.y * other.along.x;
  const gap = { x: other.through.x - one.through.x, y: other.through.y - one.through.y };
  const step = (gap.x * other.along.y - gap.y * other.along.x) / scale;
  return { x: one.through.x + one.along.x * step, y: one.through.y + one.along.y * step };
}
