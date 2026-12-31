import { useEffect, useRef } from "react";
import type { PixelImage } from "../../covers/domain/pixels";

interface PixelCanvasProps {
  image: PixelImage;
  label: string;
}

/** Shows a picture that exists only in memory. */
export function PixelCanvas({ image, label }: PixelCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height, data } = image;

  useEffect(() => {
    canvas.current?.getContext("2d")?.putImageData(new ImageData(data, width, height), 0, 0);
  }, [data, width, height]);

  return (
    <canvas ref={canvas} className="cover-photo__picture" width={width} height={height} role="img" aria-label={label} />
  );
}
