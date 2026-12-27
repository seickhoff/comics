/** The Comics mark: a "C" in a comic-book burst, on the sky-to-indigo accent. */

const NAVY = "#262d3c";
const YELLOW = "#ffd43b";
const SIZE = 1024;
const HALF = 0.5;
const CENTRE = SIZE * HALF;
/** How much of a splash screen's width the mark takes. */
const SPLASH_MARK_SHARE = 0.28;

export interface MarkOptions {
  /** Corner radius of the tile; 0 gives the full square that iOS and maskable icons need. */
  corner: number;
  /** How much of the tile the burst fills; maskable icons keep it inside the safe zone. */
  scale: number;
}

export const ROUNDED_TILE: MarkOptions = { corner: 230, scale: 1 };
export const FULL_BLEED: MarkOptions = { corner: 0, scale: 1 };
export const MASKABLE: MarkOptions = { corner: 0, scale: 0.78 };

const BURST = {
  points: 12,
  longTip: 440,
  shortTip: 396,
  valley: 300,
  tilt: 0.1,
  outline: 34,
};
/** Two steps around the burst make one point: out to a tip, then in to a valley. */
const STEPS_PER_POINT = 2;
const LETTER_C = "M664 420 A182 182 0 1 0 664 604";
const LETTER_WEIGHT = 112;

const ACCENT = `<defs>
    <linearGradient id="accent" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#4fa6f2"/>
      <stop offset="1" stop-color="#4a63f0"/>
    </linearGradient>
  </defs>`;

/** Tips alternate between long and short, so the burst looks hand-drawn. */
function burstRadius(step: number): number {
  if (step % STEPS_PER_POINT) return BURST.valley;
  return (step / STEPS_PER_POINT) % STEPS_PER_POINT ? BURST.shortTip : BURST.longTip;
}

function burstCorner(step: number): string {
  const angle = BURST.tilt + (Math.PI * step) / BURST.points;
  const radius = burstRadius(step);
  return `${Math.round(CENTRE + radius * Math.sin(angle))},${Math.round(CENTRE - radius * Math.cos(angle))}`;
}

const BURST_CORNERS = Array.from({ length: BURST.points * STEPS_PER_POINT }, (_, step) => burstCorner(step)).join(" ");

export function comicsMarkSvg({ corner, scale }: MarkOptions): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
  ${ACCENT}
  <rect width="${SIZE}" height="${SIZE}" rx="${corner}" fill="url(#accent)"/>
  <g transform="translate(${CENTRE} ${CENTRE}) scale(${scale}) translate(-${CENTRE} -${CENTRE})" stroke="${NAVY}">
    <polygon points="${BURST_CORNERS}" fill="${YELLOW}" stroke-width="${BURST.outline}" stroke-linejoin="round"/>
    <path d="${LETTER_C}" fill="none" stroke-width="${LETTER_WEIGHT}"/>
  </g>
</svg>`;
}

export function splashSvg({ width, height }: { width: number; height: number }): string {
  const size = Math.round(width * SPLASH_MARK_SHARE);
  const mark = Buffer.from(comicsMarkSvg(ROUNDED_TILE)).toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="${NAVY}"/>
  <image x="${Math.round((width - size) * HALF)}" y="${Math.round((height - size) * HALF)}" width="${size}" height="${size}" href="data:image/svg+xml;base64,${mark}"/>
</svg>`;
}
