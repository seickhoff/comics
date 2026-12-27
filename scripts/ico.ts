/** Packs PNGs into a .ico file, for browsers that can't show an SVG favicon. */

const HEADER_BYTES = 6;
const ENTRY_BYTES = 16;
const ICON_TYPE = 1;
const COLOR_PLANES = 1;
const BITS_PER_PIXEL = 32;
/** Where each field sits in the file header and in an image's entry. */
const HEADER = { type: 2, count: 4 };
const ENTRY = { width: 0, height: 1, planes: 4, bits: 6, length: 8, offset: 12 };

export interface IcoImage {
  readonly size: number;
  readonly png: Buffer;
}

export function packIco(images: readonly IcoImage[]): Buffer {
  const pngs = images.map(({ png }) => png);
  const firstOffset = HEADER_BYTES + ENTRY_BYTES * images.length;
  const entries = images.map((image, index) => {
    const before = Buffer.concat(pngs.slice(0, index)).length;
    return entryOf(image, firstOffset + before);
  });
  return Buffer.concat([headerFor(images.length), ...entries, ...pngs]);
}

function headerFor(count: number): Buffer {
  const header = Buffer.alloc(HEADER_BYTES);
  header.writeUInt16LE(ICON_TYPE, HEADER.type);
  header.writeUInt16LE(count, HEADER.count);
  return header;
}

function entryOf({ size, png }: IcoImage, offset: number): Buffer {
  const entry = Buffer.alloc(ENTRY_BYTES);
  entry.writeUInt8(size, ENTRY.width);
  entry.writeUInt8(size, ENTRY.height);
  entry.writeUInt16LE(COLOR_PLANES, ENTRY.planes);
  entry.writeUInt16LE(BITS_PER_PIXEL, ENTRY.bits);
  entry.writeUInt32LE(png.length, ENTRY.length);
  entry.writeUInt32LE(offset, ENTRY.offset);
  return entry;
}
