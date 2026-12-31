/** The photo is searched at this size, which hides print detail and keeps it quick. */
export const SEARCH_SIZE = 360;

export const HALF_TURN = 180;
export const RIGHT_ANGLE = 90;

/** Changes in brightness from one pixel to the next, out of 255. */
export const EDGE = {
  /** Fainter than this is paper grain or noise. */
  faint: 2.5,
  /** From here on an edge counts in full, so loud artwork can't outvote a quiet cover edge. */
  clear: 9,
};

/** A shadow darkens every color by the same share, but never to black. Its edge is not the cover's. */
export const SHADOW = { darkest: 0.5, lightest: 0.985, evenness: 0.05, weight: 0.3 };

/** The colors just inside and outside a side differ, unlike those beside a floorboard gap or a tile joint. */
export const CONTRAST = { away: 5, blur: 2, clear: 34 };

export const LINES = {
  /** How many of the strongest straight lines are tried as sides. */
  count: 44,
  /** Two lines closer than this in both ways are the same line. */
  sameDegrees: 3,
  sameDistance: 4,
  /** How far an edge's own direction may be off the line it belongs to. */
  spreadDegrees: 2,
};

export const SIDES = {
  /** Opposite sides may lean toward each other this much when the phone is tilted. */
  maxLean: 24,
  /** Neighbouring sides meet at a right angle, give or take this much. */
  maxSkew: 24,
  /** The cover fills at least this share of the photo's shorter side. */
  minGap: 0.3,
  /** Corners may be this far outside the photo, as a share of its longer side. */
  overhang: 0.02,
  samples: 40,
  /** An edge counts on the side itself or one pixel to either side of it. */
  beside: [-1, 0, 1],
  /** How well an edge must point across the side to count, where 1 is exactly. */
  alignment: 0.94,
};

/** Width as a share of height. Comics are close to 0.65, magazines and older comics wider. */
export const SHAPE = { usual: 0.665, spread: 0.2 };

export const SCORE = {
  /** The weakest side counts this much against the average of all four. */
  weakest: 0.8,
  /** Prefers the cover's outline over a frame printed inside it. */
  area: 0.45,
  /** Below this the outline is a guess, and the person is asked to place the corners. */
  sure: 0.36,
};

export const REFINING = {
  samples: 90,
  /** Leaves out the ends of a side, where corners are often rounded or bent. */
  inset: 0.06,
  /** How far to either side the exact edge is looked for, in search pixels. */
  reach: 7,
  /** Change across an edge, summed over the colors, from which it counts in full. */
  clear: 36,
  /** How much more a line at the outer limit counts than one at the inner limit: covers often have a printed frame. */
  outward: 0.16,
  /** The exact edge lies this close to the best line, in photo pixels. */
  closeness: 4,
  /** Points on each side of a place that are averaged to measure the step across it. */
  window: 3,
  /** How many times the points furthest from the line are dropped, and what share stays. */
  rounds: 4,
  kept: 0.75,
};
