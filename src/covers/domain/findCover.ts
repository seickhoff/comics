import { HALF } from "./arithmetic";
import { REFINING, SCORE, SEARCH_SIZE } from "./detection.constants";
import { findEdges } from "./edges";
import { findLines } from "./lines";
import { findOutline } from "./outline";
import { shrink, type PixelImage } from "./pixels";
import { scaleQuad, standUp, type Quad } from "./quad";
import { refineCorners } from "./refine";

export interface FoundCover {
  readonly corners: Quad;
  /** Whether the outline is clear enough to use without asking. */
  readonly isSure: boolean;
}

/** Room left around the starting corners when no cover is found. */
const MARGIN = 0.1;

/** Finds the comic in a photo and puts its corners on the exact edge. */
export function findCover(photo: PixelImage): FoundCover {
  const small = shrink(photo, SEARCH_SIZE);
  const edges = findEdges(small);
  const outline = findOutline(edges, findLines(edges));
  if (!outline) return { corners: insideOf(photo), isSure: false };
  const scale = photo.width / small.width;
  // A pixel's place is its top left corner, and an edge is measured at its middle.
  const middle = ({ x, y }: { x: number; y: number }) => ({ x: x + HALF, y: y + HALF });
  const [topLeft, topRight, bottomRight, bottomLeft] = outline.corners;
  const rough = scaleQuad([middle(topLeft), middle(topRight), middle(bottomRight), middle(bottomLeft)], scale);
  const corners = refineCorners({ photo, corners: rough, reach: Math.ceil(REFINING.reach * scale) });
  return { corners: standUp(corners), isSure: outline.score >= SCORE.sure };
}

function insideOf({ width, height }: PixelImage): Quad {
  const left = width * MARGIN;
  const top = height * MARGIN;
  return [
    { x: left, y: top },
    { x: width - left, y: top },
    { x: width - left, y: height - top },
    { x: left, y: height - top },
  ];
}
