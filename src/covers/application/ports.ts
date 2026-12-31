import type { PixelImage } from "../domain/pixels";

/** Turns the phone's photos into pixels, and finished pictures into small files. */
export interface Darkroom {
  /** Upright, whichever way the phone was held, and no larger than cover finding needs. */
  open(photo: Blob): Promise<PixelImage>;
  develop(picture: PixelImage): Promise<Blob>;
}

export interface CoverServer {
  /** Stores a picture and answers with the cover id a comic shows it by. */
  keep(picture: Blob): Promise<string>;
}
