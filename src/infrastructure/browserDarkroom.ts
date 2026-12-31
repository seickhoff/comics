import type { Darkroom } from "../covers/application/ports";
import type { PixelImage } from "../covers/domain/pixels";
import { LONGEST_SIDE, TARGET_FILE_SIZE, PICTURE_TYPE, QUALITIES } from "./darkroom.constants";

const UNREADABLE = "That photo couldn't be opened. Try taking it again.";
const NOT_SAVED = "The cover couldn't be saved as a picture. Try again.";

export class BrowserDarkroom implements Darkroom {
  async open(photo: Blob): Promise<PixelImage> {
    const picture = await load(photo);
    const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.naturalWidth, picture.naturalHeight));
    const width = Math.round(picture.naturalWidth * scale);
    const height = Math.round(picture.naturalHeight * scale);
    const { canvas, brush } = canvasOf({ width, height });
    brush.drawImage(picture, 0, 0, width, height);
    const pixels = brush.getImageData(0, 0, width, height);
    release(canvas);
    return pixels;
  }

  async develop({ width, height, data }: PixelImage): Promise<Blob> {
    const { canvas, brush } = canvasOf({ width, height });
    brush.putImageData(new ImageData(data, width, height), 0, 0);
    const [best, ...smaller] = QUALITIES;
    let file = await encode(canvas, best);
    for (const quality of smaller) {
      if (file.size <= TARGET_FILE_SIZE) break;
      file = await encode(canvas, quality);
    }
    release(canvas);
    return file;
  }
}

/** An <img> applies the turn the phone recorded in the photo. */
async function load(photo: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(photo);
  try {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    return picture;
  } catch {
    throw new Error(UNREADABLE);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasOf(size: { width: number; height: number }) {
  const canvas = Object.assign(document.createElement("canvas"), size);
  const brush = canvas.getContext("2d", { willReadFrequently: true });
  if (!brush) throw new Error(UNREADABLE);
  return { canvas, brush };
}

/** Safari keeps a canvas's memory until it is made empty. */
function release(canvas: HTMLCanvasElement): void {
  Object.assign(canvas, { width: 0, height: 0 });
}

function encode(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((file) => (file ? resolve(file) : reject(new Error(NOT_SAVED))), PICTURE_TYPE, quality);
  });
}
