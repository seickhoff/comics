import { SHADOW } from "./detection.constants";
import { COLORS } from "./pixels";

/** What an edge between two colors counts for: less when one is just the other in shadow. */
export function weightOfStep(one: ArrayLike<number>, other: ArrayLike<number>): number {
  let least = Infinity;
  let most = 0;
  for (const color of COLORS) {
    const share = (one[color] + 1) / (other[color] + 1);
    least = Math.min(least, share);
    most = Math.max(most, share);
  }
  const darkest = least < 1 ? least : 1 / most;
  const isEven = most - least <= SHADOW.evenness * most;
  const isShadow = isEven && darkest >= SHADOW.darkest && darkest <= SHADOW.lightest;
  return isShadow ? SHADOW.weight : 1;
}
