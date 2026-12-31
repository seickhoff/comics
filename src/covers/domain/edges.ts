import { CONTRAST, EDGE } from "./detection.constants";
import { blur, CHANNELS, COLORS, type PixelImage } from "./pixels";
import type { Point } from "./quad";

/** How sharply the picture changes at each pixel, and in which direction. */
export interface EdgeMap {
  readonly width: number;
  readonly height: number;
  /** From 0 for nothing to 1 for a clear edge. */
  readonly strength: Float32Array;
  readonly across: Float32Array;
  readonly down: Float32Array;
}

interface Measuring {
  readonly image: PixelImage;
  /** The picture without its fine detail. */
  readonly smooth: PixelImage;
  readonly map: EdgeMap;
  readonly pixel: number;
}

const CENTER_WEIGHT = 2;
/** The weights on one side of the Sobel filter, times the two pixels it spans. */
const SOBEL_SCALE = 8;

/** Measures every color by itself, so a red cover on a green cloth still stands out at equal brightness. */
export function findEdges(image: PixelImage): EdgeMap {
  const { width, height } = image;
  const empty = () => new Float32Array(width * height);
  const map: EdgeMap = { width, height, strength: empty(), across: empty(), down: empty() };
  const smooth = blur(image, CONTRAST.blur);
  // Beside the photo's own border there is nothing to compare an edge with.
  const border = CONTRAST.away;
  for (let y = border; y < height - border; y++) {
    for (let x = border; x < width - border; x++) measureEdge({ image, smooth, map, pixel: y * width + x });
  }
  return map;
}

function measureEdge({ image, smooth, map, pixel }: Measuring): void {
  let strongest = 0;
  for (const color of COLORS) {
    const { across, down } = slopeAt({ image, place: pixel * CHANNELS.count + color });
    const strength = Math.hypot(across, down);
    if (strength <= strongest) continue;
    strongest = strength;
    map.across[pixel] = across / strength;
    map.down[pixel] = down / strength;
  }
  if (strongest < EDGE.faint) return;
  map.strength[pixel] = Math.min(1, strongest / EDGE.clear) * contrastAcross({ smooth, map, pixel });
}

/** How different the picture is a little way to either side of an edge, from 0 to 1. */
function contrastAcross({ smooth, map, pixel }: Omit<Measuring, "image">): number {
  const x = pixel % map.width;
  const y = (pixel - x) / map.width;
  const reach = { x: map.across[pixel] * CONTRAST.away, y: map.down[pixel] * CONTRAST.away };
  const one = placeOf(smooth, { x: x + reach.x, y: y + reach.y });
  const other = placeOf(smooth, { x: x - reach.x, y: y - reach.y });
  const difference = Math.max(
    ...COLORS.map((color) => Math.abs(smooth.data[one + color] - smooth.data[other + color]))
  );
  return Math.min(1, difference / CONTRAST.clear);
}

function placeOf({ width, height }: PixelImage, { x, y }: Point): number {
  const column = Math.min(Math.max(Math.round(x), 0), width - 1);
  const row = Math.min(Math.max(Math.round(y), 0), height - 1);
  return (row * width + column) * CHANNELS.count;
}

function slopeAt({ image, place }: { image: PixelImage; place: number }): { across: number; down: number } {
  const { data } = image;
  const right = CHANNELS.count;
  const below = image.width * CHANNELS.count;
  const line = ({ middle, step }: { middle: number; step: number }) =>
    data[middle - step] + CENTER_WEIGHT * data[middle] + data[middle + step];
  return {
    across: (line({ middle: place + right, step: below }) - line({ middle: place - right, step: below })) / SOBEL_SCALE,
    down: (line({ middle: place + below, step: right }) - line({ middle: place - below, step: right })) / SOBEL_SCALE,
  };
}
