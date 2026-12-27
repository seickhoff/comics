import type { RankedItem } from "../comics/domain/rankings";

/** The parts of a ranked item that its row shows. */
export function faceOf({ label, labelEnd, detail, value }: RankedItem) {
  return { label, labelEnd, detail, value };
}
