import { useEffect, useRef, useState } from "react";

const PAGE_LENGTH = 80;
/** Starts drawing the next page this far before its place comes on screen. */
const LOOK_AHEAD = "800px";
const SCROLLER = ".screen-content";

interface LongList<T> {
  readonly items: readonly T[];
  /** Starts again from the first page whenever this changes. */
  readonly viewKey: string;
}

/** Draws a long list a page at a time, adding more as its end nears the screen. */
export function useShowMore<T>({ items, viewKey }: LongList<T>) {
  const [view, setView] = useState({ count: PAGE_LENGTH, viewKey });
  const end = useRef<HTMLDivElement>(null);
  const count = view.viewKey === viewKey ? view.count : PAGE_LENGTH;
  const hasMore = count < items.length;

  useEffect(() => {
    if (!hasMore || !end.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setView({ count: count + PAGE_LENGTH, viewKey }),
      { root: end.current.closest(SCROLLER), rootMargin: LOOK_AHEAD }
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [count, hasMore, viewKey]);

  return { shown: items.slice(0, count), sentinel: hasMore && <div ref={end} aria-hidden="true" /> };
}
