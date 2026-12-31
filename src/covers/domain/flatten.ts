import { HALF } from "./arithmetic";
import { blankImage, CHANNELS, COLORS, OPAQUE, type PixelImage } from "./pixels";
import { sizeOf, type Point, type Quad, type Size } from "./quad";

/** Each finished pixel averages a grid of this many samples each way, so shrinking stays smooth. */
const SAMPLES = 2;
/** Colors are blended from this many pixels each way. */
const NEIGHBORS = 2;

interface Flattening {
  readonly photo: PixelImage;
  readonly corners: Quad;
  /** How wide the finished picture is at most. It is never blown up beyond the photo. */
  readonly maxWidth: number;
}

/** Looks straight down on the cover: cuts it out along its corners and undoes the tilt of the camera. */
export function flatten({ photo, corners, maxWidth }: Flattening): PixelImage {
  const { width, height } = flatSizeOf({ corners, maxWidth });
  const flat = blankImage(width, height);
  const toPhoto = placeOnQuad(corners);
  const sum = new Float32Array(COLORS.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      sum.fill(0);
      for (let sample = 0; sample < SAMPLES * SAMPLES; sample++) {
        const u = (x + ((sample % SAMPLES) + 1 / SAMPLES) / SAMPLES) / width;
        const v = (y + (Math.floor(sample / SAMPLES) + 1 / SAMPLES) / SAMPLES) / height;
        addSample({ photo, at: toPhoto(u, v), sum });
      }
      const target = (y * width + x) * CHANNELS.count;
      for (const color of COLORS) flat.data[target + color] = sum[color] / (SAMPLES * SAMPLES);
      flat.data[target + CHANNELS.opacity] = OPAQUE;
    }
  }
  return flat;
}

export function flatSizeOf({ corners, maxWidth }: Omit<Flattening, "photo">): Size {
  const { width, height } = sizeOf(corners);
  const scale = Math.min(1, maxWidth / width);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Where each place on the flat cover, from 0 to 1 across and down, lies in the photo. */
function placeOnQuad([p0, p1, p2, p3]: Quad): (u: number, v: number) => Point {
  const lean = { x: p0.x - p1.x + p2.x - p3.x, y: p0.y - p1.y + p2.y - p3.y };
  const right = { x: p1.x - p2.x, y: p1.y - p2.y };
  const down = { x: p3.x - p2.x, y: p3.y - p2.y };
  const scale = right.x * down.y - down.x * right.y;
  const g = (lean.x * down.y - down.x * lean.y) / scale;
  const h = (right.x * lean.y - lean.x * right.y) / scale;
  const across = { x: p1.x - p0.x + g * p1.x, y: p1.y - p0.y + g * p1.y };
  const along = { x: p3.x - p0.x + h * p3.x, y: p3.y - p0.y + h * p3.y };
  return (u, v) => {
    const depth = g * u + h * v + 1;
    return { x: (across.x * u + along.x * v + p0.x) / depth, y: (across.y * u + along.y * v + p0.y) / depth };
  };
}

/** Adds the photo's color at a place between pixels, blended from the four around it. */
function addSample({ photo, at, sum }: { photo: PixelImage; at: Point; sum: Float32Array }): void {
  const x = clamp(at.x - HALF, photo.width - 1);
  const y = clamp(at.y - HALF, photo.height - 1);
  const left = Math.min(Math.floor(x), photo.width - NEIGHBORS);
  const top = Math.min(Math.floor(y), photo.height - NEIGHBORS);
  const start = (top * photo.width + left) * CHANNELS.count;
  const below = start + photo.width * CHANNELS.count;
  const across = x - left;
  const down = y - top;
  for (const color of COLORS) {
    const upper = photo.data[start + color] * (1 - across) + photo.data[start + CHANNELS.count + color] * across;
    const lower = photo.data[below + color] * (1 - across) + photo.data[below + CHANNELS.count + color] * across;
    sum[color] += upper * (1 - down) + lower * down;
  }
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}
