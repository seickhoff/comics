import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";

const COVERS_FOLDER = "covers";
const PHOTO_PREFIX = "photo-";
/** Covers from the Grand Comics Database are named by issue number; members' own photos by a random id. */
const KINDS = [
  { id: /^\d+$/, extension: "webp" },
  { id: /^photo-[\da-f-]{36}$/, extension: "jpg" },
];
const JPEG_START = Buffer.from("ffd8ff", "hex");
const NOT_A_PHOTO = "Send the cover as a JPEG photo.";

/** The cover pictures in DATA_DIR/covers. */
export class CoverFiles {
  readonly root: string;

  constructor(dataDir: string) {
    this.root = resolve(join(dataDir, COVERS_FOLDER));
  }

  /** The file a cover would be in, or nothing when the id can't be a cover's. */
  nameOf(id: string): string | undefined {
    const kind = KINDS.find((candidate) => candidate.id.test(id));
    return kind && `${id}.${kind.extension}`;
  }

  async add(photo: unknown): Promise<string> {
    if (!isJpeg(photo)) throw new Refusal(REFUSAL.invalid, NOT_A_PHOTO);
    const id = PHOTO_PREFIX + randomUUID();
    await mkdir(this.root, { recursive: true });
    await writeFile(join(this.root, `${this.nameOf(id)}`), photo, { flag: "wx" });
    return id;
  }
}

function isJpeg(photo: unknown): photo is Buffer {
  return Buffer.isBuffer(photo) && photo.subarray(0, JPEG_START.length).equals(JPEG_START);
}
