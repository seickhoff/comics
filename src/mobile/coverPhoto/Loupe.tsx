import { useEffect, useRef } from "react";
import type { CoverPhoto } from "../../covers/domain/coverPhoto";

/** How much of the photo the loupe shows, in photo pixels. */
const VIEW = 110;
const HALF = 55;

interface LoupeProps {
  coverPhoto: CoverPhoto;
  index: number;
}

/** Magnifies the corner being moved, because the finger covers it. It stays on the side away from the finger. */
export function Loupe({ coverPhoto: { photo, corners }, index }: LoupeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { x, y } = corners[index];

  useEffect(() => {
    const brush = canvas.current?.getContext("2d");
    brush?.clearRect(0, 0, VIEW, VIEW);
    brush?.putImageData(new ImageData(photo.data, photo.width, photo.height), HALF - x, HALF - y);
  }, [photo, x, y]);

  return (
    <div className="loupe" data-side={x + x < photo.width ? "right" : "left"} aria-hidden="true">
      <canvas ref={canvas} width={VIEW} height={VIEW} />
      <svg viewBox={`${x - HALF} ${y - HALF} ${VIEW} ${VIEW}`}>
        <polygon
          className="cover-photo__outline"
          points={corners.map((corner) => `${corner.x},${corner.y}`).join(" ")}
        />
      </svg>
    </div>
  );
}
