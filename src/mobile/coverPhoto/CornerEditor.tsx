import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { CoverPhoto } from "../../covers/domain/coverPhoto";
import type { Point } from "../../covers/domain/quad";
import { ARROW_STEPS } from "../keys.constants";
import { Loupe } from "./Loupe";
import { PixelCanvas } from "./PixelCanvas";

const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];
const WHOLE = 100;

interface CornerEditorProps {
  coverPhoto: CoverPhoto;
  onPlace: (index: number, to: Point) => void;
}

/** The photo with a handle on each corner of the cover. */
export function CornerEditor({ coverPhoto, onPlace }: CornerEditorProps) {
  const { photo, corners } = coverPhoto;
  const { frame, held, handlersFor } = useCornerDrag({ coverPhoto, onPlace });
  return (
    <div ref={frame} className="cover-photo__frame">
      <PixelCanvas image={photo} label="Your photo" />
      <svg className="cover-photo__lines" viewBox={`0 0 ${photo.width} ${photo.height}`} aria-hidden="true">
        <polygon className="cover-photo__outline" points={corners.map(({ x, y }) => `${x},${y}`).join(" ")} />
      </svg>
      {corners.map(({ x, y }, index) => (
        <button
          key={CORNER_NAMES[index]}
          type="button"
          className="corner-handle"
          aria-label={`${CORNER_NAMES[index]} corner`}
          style={{ left: `${(x / photo.width) * WHOLE}%`, top: `${(y / photo.height) * WHOLE}%` }}
          {...handlersFor(index)}
        />
      ))}
      {held && <Loupe coverPhoto={coverPhoto} index={held.index} />}
    </div>
  );
}

interface Held {
  readonly index: number;
  /** From the finger to the corner, so the corner doesn't jump when it is touched off center. */
  readonly offset: Point;
}

function useCornerDrag({ coverPhoto: { photo, corners }, onPlace }: CornerEditorProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<Held>();

  const placeOf = ({ clientX, clientY }: PointerEvent): Point => {
    const { left, top, width } = frame.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: photo.width };
    const scale = photo.width / width;
    return { x: (clientX - left) * scale, y: (clientY - top) * scale };
  };
  const letGo = () => setHeld(undefined);

  const handlersFor = (index: number) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      const at = placeOf(event);
      setHeld({ index, offset: { x: corners[index].x - at.x, y: corners[index].y - at.y } });
    },
    onPointerMove: (event: PointerEvent) => {
      if (held?.index !== index) return;
      const at = placeOf(event);
      onPlace(index, { x: at.x + held.offset.x, y: at.y + held.offset.y });
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
    onKeyDown: ({ key }: KeyboardEvent) => {
      const step = ARROW_STEPS.get(key);
      if (step) onPlace(index, { x: corners[index].x + step.x, y: corners[index].y + step.y });
    },
  });
  return { frame, held, handlersFor };
}
