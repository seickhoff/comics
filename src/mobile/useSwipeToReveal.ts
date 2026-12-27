import { useRef, useState, type PointerEvent } from "react";

/** How far a row slides to show what is behind it. */
const REVEAL_WIDTH = 84;
/** A row can be pulled a little further, as on iPhone. */
const STRETCH = 1.3;
/** Letting go past the middle opens the row. */
const OPENING_POINT = 0.5;
/** Movement before a touch counts as a swipe and not a tap. */
const SWIPE_THRESHOLD = 10;
const MOUSE = "mouse";

interface Drag {
  readonly startX: number;
  readonly startOffset: number;
  hasMoved: boolean;
}

/** Slides a row left under the finger, and settles it open or closed. */
export function useSwipeToReveal() {
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const drag = useRef<Drag>(undefined);

  const onPointerDown = (event: PointerEvent) => {
    drag.current = dragFrom(offset, event);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current || !isSwipe(drag.current, event)) return;
    if (!drag.current.hasMoved) event.currentTarget.setPointerCapture(event.pointerId);
    drag.current.hasMoved = true;
    setIsDragging(true);
    setOffset(offsetUnder(drag.current, event));
  };
  const onPointerUp = () => {
    if (drag.current?.hasMoved) setOffset(settledOffset(offset));
    setIsDragging(false);
    // The click that follows still needs to know this was a swipe.
    window.setTimeout(() => (drag.current = undefined));
  };

  const handlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
  return { offset, isDragging, handlers, close: () => setOffset(0), wasSwiped: () => !!drag.current?.hasMoved };
}

/** A mouse has no need to swipe. */
function dragFrom(offset: number, event: PointerEvent): Drag | undefined {
  if (event.pointerType === MOUSE) return undefined;
  return { startX: event.clientX, startOffset: offset, hasMoved: false };
}

function isSwipe(drag: Drag, event: PointerEvent): boolean {
  return drag.hasMoved || Math.abs(event.clientX - drag.startX) >= SWIPE_THRESHOLD;
}

function offsetUnder(drag: Drag, event: PointerEvent): number {
  const wanted = drag.startOffset + event.clientX - drag.startX;
  return Math.max(-REVEAL_WIDTH * STRETCH, Math.min(0, wanted));
}

function settledOffset(offset: number): number {
  return offset < -REVEAL_WIDTH * OPENING_POINT ? -REVEAL_WIDTH : 0;
}
