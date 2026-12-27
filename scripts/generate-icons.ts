/** Draws the Home Screen icons and iPhone splash screens into public/. Run with `npm run icons`. */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { bookMarkSvg, FULL_BLEED, MASKABLE, ROUNDED_TILE, splashSvg } from "./book-mark.ts";
import { IPHONE_SCREENS, splashPath, splashPixels } from "./iphone-screens.ts";

const PUBLIC = new URL("../public/", import.meta.url);

const ICONS = [
  { file: "icons/apple-touch-icon-180.png", size: 180, mark: FULL_BLEED },
  { file: "icons/icon-192.png", size: 192, mark: ROUNDED_TILE },
  { file: "icons/icon-512.png", size: 512, mark: ROUNDED_TILE },
  { file: "icons/icon-512-maskable.png", size: 512, mark: MASKABLE },
];

interface Picture {
  readonly svg: string;
  readonly file: string;
  readonly width: number;
  readonly height: number;
}

async function render({ svg, file, width, height }: Picture) {
  const target = new URL(file, PUBLIC);
  await mkdir(new URL(".", target), { recursive: true });
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .png({ compressionLevel: 9, palette: true })
    .toFile(target.pathname);
  console.log(`wrote public/${file}`);
}

await writeFile(new URL("favicon.svg", PUBLIC), bookMarkSvg(ROUNDED_TILE));
for (const { file, size, mark } of ICONS) {
  await render({ svg: bookMarkSvg(mark), file, width: size, height: size });
}
for (const screen of IPHONE_SCREENS) {
  const { width, height } = splashPixels(screen);
  await render({ svg: splashSvg({ width, height }), file: splashPath(screen), width, height });
}
