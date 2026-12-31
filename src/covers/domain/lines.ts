import { HALF_TURN, LINES, RIGHT_ANGLE } from "./detection.constants";
import type { EdgeMap } from "./edges";
import type { Point } from "./quad";

/** A straight line, by the direction it faces and how far it is from the photo's top left corner. */
export interface Line {
  /** From 0 up to 180 degrees. */
  readonly degrees: number;
  /** Negative when the line lies behind the corner. */
  readonly distance: number;
}

interface Votes {
  readonly counts: Float32Array;
  readonly reach: number;
  readonly span: number;
}

const DIRECTIONS = Array.from({ length: HALF_TURN }, (_, degrees) => directionOf(degrees));

/** The strongest straight lines, found by letting every edge pixel vote for the lines it could be on. */
export function findLines(edges: EdgeMap): Line[] {
  const votes = countVotes(edges);
  const chosen: Line[] = [];
  for (const line of peaksOf(votes)) {
    if (chosen.length === LINES.count) break;
    if (!chosen.some((other) => isSameLine(line, other))) chosen.push(line);
  }
  return chosen;
}

export function directionOf(degrees: number): Point {
  const radians = (degrees * Math.PI) / HALF_TURN;
  return { x: Math.cos(radians), y: Math.sin(radians) };
}

/** The angle between two lines, from 0 for parallel to 90. */
export function angleBetween(one: Line, other: Line): number {
  const difference = Math.abs(one.degrees - other.degrees);
  return Math.min(difference, HALF_TURN - difference);
}

export function crossingOf(one: Line, other: Line): Point {
  const a = directionOf(one.degrees);
  const b = directionOf(other.degrees);
  const scale = a.x * b.y - a.y * b.x;
  return {
    x: (one.distance * b.y - other.distance * a.y) / scale,
    y: (other.distance * a.x - one.distance * b.x) / scale,
  };
}

function countVotes({ width, height, strength, across, down }: EdgeMap): Votes {
  const reach = Math.ceil(Math.hypot(width, height));
  const span = reach + reach + 1;
  const counts = new Float32Array(HALF_TURN * span);
  strength.forEach((weight, pixel) => {
    if (weight === 0) return;
    const x = pixel % width;
    const y = (pixel - x) / width;
    const facing = Math.round((Math.atan2(down[pixel], across[pixel]) * HALF_TURN) / Math.PI);
    for (let offset = -LINES.spreadDegrees; offset <= LINES.spreadDegrees; offset++) {
      const degrees = (facing + offset + HALF_TURN + HALF_TURN) % HALF_TURN;
      const direction = DIRECTIONS[degrees];
      counts[degrees * span + reach + Math.round(x * direction.x + y * direction.y)] += weight;
    }
  });
  return { counts, reach, span };
}

function peaksOf({ counts, reach, span }: Votes): Line[] {
  const peaks: number[] = [];
  counts.forEach((count, cell) => {
    if (count > 0 && count >= (counts[cell - 1] ?? 0) && count > (counts[cell + 1] ?? 0)) peaks.push(cell);
  });
  peaks.sort((one, other) => counts[other] - counts[one]);
  return peaks.map((cell) => ({ degrees: Math.floor(cell / span), distance: (cell % span) - reach }));
}

function isSameLine(one: Line, other: Line): boolean {
  if (angleBetween(one, other) > LINES.sameDegrees) return false;
  const isTurnedOver = Math.abs(one.degrees - other.degrees) > RIGHT_ANGLE;
  const distance = isTurnedOver ? -other.distance : other.distance;
  return Math.abs(one.distance - distance) <= LINES.sameDistance;
}
