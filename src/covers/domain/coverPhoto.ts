import { findCover } from "./findCover";
import { flatten } from "./flatten";
import type { PixelImage } from "./pixels";
import { isConvex, moveCorner, turnClockwise, type Point, type Quad } from "./quad";

/** A photo of a comic, with the corners its cover is cut out along. */
export interface CoverPhoto {
  readonly photo: PixelImage;
  readonly corners: Quad;
}

export interface StartedPhoto extends CoverPhoto {
  /** Whether the corners are clear enough to use without asking. */
  readonly isSure: boolean;
}

/** Twice as sharp as the covers from the Grand Comics Database, and still a small file. */
const COVER_WIDTH = 800;

export function startCoverPhoto(photo: PixelImage): StartedPhoto {
  return { photo, ...findCover(photo) };
}

export function cutOut({ photo, corners }: CoverPhoto): PixelImage {
  return flatten({ photo, corners, maxWidth: COVER_WIDTH });
}

export function turned<T extends CoverPhoto>(coverPhoto: T): T {
  return { ...coverPhoto, corners: turnClockwise(coverPhoto.corners) };
}

/** Moves one corner, but never outside the photo or to where the cover would fold over itself. */
export function withCornerAt<T extends CoverPhoto>(coverPhoto: T, { index, to }: { index: number; to: Point }): T {
  const { photo } = coverPhoto;
  const inside = { x: within(to.x, photo.width), y: within(to.y, photo.height) };
  const corners = moveCorner(coverPhoto.corners, { index, to: inside });
  return isConvex(corners) ? { ...coverPhoto, corners } : coverPhoto;
}

function within(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}
