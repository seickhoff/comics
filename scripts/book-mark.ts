/** The Comics mark: an open book in the sky-to-indigo accent on night navy. */

const NAVY = "#262d3c";
const SIZE = 1024;
const HALF = 0.5;
const CENTRE = SIZE * HALF;
/** The book is drawn slightly low, so it is lifted to look centred. */
const LIFT = 20;
/** How much of a splash screen's width the mark takes. */
const SPLASH_MARK_SHARE = 0.28;

export interface MarkOptions {
  /** Corner radius of the tile; 0 gives the full square that iOS and maskable icons need. */
  corner: number;
  /** How much of the tile the book fills; maskable icons keep it inside the safe zone. */
  scale: number;
}

export const ROUNDED_TILE: MarkOptions = { corner: 230, scale: 1 };
export const FULL_BLEED: MarkOptions = { corner: 0, scale: 1 };
export const MASKABLE: MarkOptions = { corner: 0, scale: 0.78 };

const LEFT_PAGE = "M512 330 C430 262 330 246 206 250 V742 C330 738 430 756 512 822 Z";
const RIGHT_PAGE = "M512 330 C594 262 694 246 818 250 V742 C694 738 594 756 512 822 Z";
/** Comic panels: two on the left page, two on the right. */
const PANELS = [
  "M272 324 C340 326 400 340 450 370 V516 C400 490 340 478 272 476 Z",
  "M272 536 C340 538 400 550 450 576 V716 C400 692 340 680 272 678 Z",
  "M752 324 C684 326 624 340 574 370 V592 C624 566 684 554 752 552 Z",
  "M752 612 C684 614 624 626 574 652 V716 C624 692 684 680 752 678 Z",
];

const GRADIENTS = `<defs>
    <radialGradient id="night" cx="30%" cy="22%" r="95%">
      <stop offset="0" stop-color="#343e53"/>
      <stop offset="1" stop-color="${NAVY}"/>
    </radialGradient>
    <linearGradient id="accent" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#4fa6f2"/>
      <stop offset="1" stop-color="#4a63f0"/>
    </linearGradient>
  </defs>`;

export function bookMarkSvg({ corner, scale }: MarkOptions): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
  ${GRADIENTS}
  <rect width="${SIZE}" height="${SIZE}" rx="${corner}" fill="url(#night)"/>
  <g transform="translate(${CENTRE} ${CENTRE}) scale(${scale}) translate(-${CENTRE} -${CENTRE + LIFT})">
    <g fill="url(#accent)" stroke="url(#accent)" stroke-width="36" stroke-linejoin="round">
      <path d="${LEFT_PAGE}"/>
      <path d="${RIGHT_PAGE}"/>
    </g>
    <path d="M512 330 V822" stroke="${NAVY}" stroke-width="22" stroke-linecap="round"/>
    <g fill="#fff">${PANELS.map((panel) => `<path d="${panel}"/>`).join("")}</g>
  </g>
</svg>`;
}

export function splashSvg({ width, height }: { width: number; height: number }): string {
  const size = Math.round(width * SPLASH_MARK_SHARE);
  const mark = Buffer.from(bookMarkSvg(ROUNDED_TILE)).toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="${NAVY}"/>
  <image x="${Math.round((width - size) * HALF)}" y="${Math.round((height - size) * HALF)}" width="${size}" height="${size}" href="data:image/svg+xml;base64,${mark}"/>
</svg>`;
}
