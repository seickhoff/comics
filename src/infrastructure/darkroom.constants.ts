/** The longest side of the photo that is worked on. An iPhone's full photo is more than Safari's canvas can hold. */
export const LONGEST_SIDE = 2000;

export const PICTURE_TYPE = "image/jpeg";
/** Tried in turn until the file is small enough. A very grainy photo may end a little above the target. */
export const QUALITIES = [0.82, 0.74, 0.66, 0.58, 0.5] as const;
export const TARGET_FILE_SIZE = 130 * 1024;
