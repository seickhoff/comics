/** A picture as red, green, blue and opacity for each pixel, row by row. */
export interface PixelImage {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

export const CHANNELS = { red: 0, green: 1, blue: 2, opacity: 3, count: 4 } as const;
export const COLORS = [CHANNELS.red, CHANNELS.green, CHANNELS.blue] as const;
export const OPAQUE = 255;

export function blankImage(width: number, height: number): PixelImage {
  return { width, height, data: new Uint8ClampedArray(width * height * CHANNELS.count) };
}

/** A smaller copy in which each pixel is the average of the block it stands for. */
export function shrink(image: PixelImage, longestSide: number): PixelImage {
  const step = Math.max(1, Math.max(image.width, image.height) / longestSide);
  const small = blankImage(Math.floor(image.width / step), Math.floor(image.height / step));
  for (let y = 0; y < small.height; y++) {
    for (let x = 0; x < small.width; x++) averageBlock({ image, small, x, y, step });
  }
  return small;
}

/** A copy in which each pixel is the average of those within the radius, so grain and print dots even out. */
export function blur(image: PixelImage, radius: number): PixelImage {
  const across = blurAlong({ image, radius, step: { x: 1, y: 0 } });
  return blurAlong({ image: across, radius, step: { x: 0, y: 1 } });
}

function blurAlong({ image, radius, step }: { image: PixelImage; radius: number; step: Step }): PixelImage {
  const blurred = blankImage(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) averageAlong({ image, blurred, x, y, radius, step });
  }
  return blurred;
}

interface Step {
  readonly x: number;
  readonly y: number;
}

interface Run {
  readonly image: PixelImage;
  readonly blurred: PixelImage;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly step: Step;
}

function averageAlong({ image, blurred, x, y, radius, step }: Run): void {
  const target = (y * image.width + x) * CHANNELS.count;
  for (const color of COLORS) {
    let sum = 0;
    for (let offset = -radius; offset <= radius; offset++) {
      const column = Math.min(Math.max(x + offset * step.x, 0), image.width - 1);
      const row = Math.min(Math.max(y + offset * step.y, 0), image.height - 1);
      sum += image.data[(row * image.width + column) * CHANNELS.count + color];
    }
    blurred.data[target + color] = sum / (radius + radius + 1);
  }
  blurred.data[target + CHANNELS.opacity] = OPAQUE;
}

interface Block {
  readonly image: PixelImage;
  readonly small: PixelImage;
  readonly x: number;
  readonly y: number;
  readonly step: number;
}

function averageBlock({ image, small, x, y, step }: Block): void {
  const columns = { from: Math.floor(x * step), to: Math.max(Math.floor(x * step) + 1, Math.floor((x + 1) * step)) };
  const rows = { from: Math.floor(y * step), to: Math.max(Math.floor(y * step) + 1, Math.floor((y + 1) * step)) };
  const count = (columns.to - columns.from) * (rows.to - rows.from);
  const target = (y * small.width + x) * CHANNELS.count;
  for (const color of COLORS) {
    let sum = 0;
    for (let row = rows.from; row < rows.to; row++) {
      for (let column = columns.from; column < columns.to; column++) {
        sum += image.data[(row * image.width + column) * CHANNELS.count + color];
      }
    }
    small.data[target + color] = sum / count;
  }
  small.data[target + CHANNELS.opacity] = OPAQUE;
}
