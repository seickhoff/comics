/** Draws the favicons, Home Screen icons and iPhone splash screens into public/. Run with `npm run icons`. */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { comicsMarkSvg, FULL_BLEED, MASKABLE, ROUNDED_TILE, splashSvg } from "./comics-mark.ts";
import { packIco } from "./ico.ts";
import { IPHONE_SCREENS, splashPath, splashPixels } from "./iphone-screens.ts";

const PUBLIC = new URL("../public/", import.meta.url);

const ICONS = [
  { file: "icons/apple-touch-icon-180.png", size: 180, mark: FULL_BLEED },
  { file: "icons/icon-192.png", size: 192, mark: ROUNDED_TILE },
  { file: "icons/icon-512.png", size: 512, mark: ROUNDED_TILE },
  { file: "icons/icon-512-maskable.png", size: 512, mark: MASKABLE },
];

const FAVICONS = [{ size: 16 }, { size: 32 }, { size: 48 }];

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

async function faviconImage({ size }: { size: number }) {
  const png = await sharp(Buffer.from(comicsMarkSvg(ROUNDED_TILE)))
    .resize(size, size)
    .png()
    .toBuffer();
  return { size, png };
}

await writeFile(new URL("favicon.ico", PUBLIC), packIco(await Promise.all(FAVICONS.map(faviconImage))));
await writeFile(new URL("favicon.svg", PUBLIC), comicsMarkSvg(ROUNDED_TILE));
for (const { file, size, mark } of ICONS) {
  await render({ svg: comicsMarkSvg(mark), file, width: size, height: size });
}
for (const screen of IPHONE_SCREENS) {
  const { width, height } = splashPixels(screen);
  await render({ svg: splashSvg({ width, height }), file: splashPath(screen), width, height });
}
