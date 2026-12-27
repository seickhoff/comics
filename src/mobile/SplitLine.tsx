import type { ReactNode } from "react";

interface SplitLineProps {
  start: ReactNode;
  end?: ReactNode;
}

/** One line whose start is cut short when space runs out, so its end, such as an issue number, always shows. */
export function SplitLine({ start, end }: SplitLineProps) {
  return (
    <span className="split-line">
      <span className="split-line__start">{start}</span> {end && <span className="split-line__end">{end}</span>}
    </span>
  );
}
