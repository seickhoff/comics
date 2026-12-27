/** A portrait iPhone screen in CSS points, with its device pixel ratio. */
export interface IphoneScreen {
  readonly width: number;
  readonly height: number;
  readonly ratio: number;
}

/** Every distinct screen from the iPhone SE (2nd gen) to the iPhone 17 line. Add new sizes here. */
export const IPHONE_SCREENS: readonly IphoneScreen[] = [
  { width: 440, height: 956, ratio: 3 }, // 16 Pro Max, 17 Pro Max
  { width: 430, height: 932, ratio: 3 }, // 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
  { width: 428, height: 926, ratio: 3 }, // 12 Pro Max, 13 Pro Max, 14 Plus
  { width: 420, height: 912, ratio: 3 }, // Air
  { width: 402, height: 874, ratio: 3 }, // 16 Pro, 17, 17 Pro
  { width: 393, height: 852, ratio: 3 }, // 14 Pro, 15, 15 Pro, 16
  { width: 390, height: 844, ratio: 3 }, // 12, 12 Pro, 13, 13 Pro, 14, 16e
  { width: 414, height: 896, ratio: 3 }, // XS Max, 11 Pro Max
  { width: 414, height: 896, ratio: 2 }, // XR, 11
  { width: 375, height: 812, ratio: 3 }, // X, XS, 11 Pro, 12 mini, 13 mini
  { width: 375, height: 667, ratio: 2 }, // SE (2nd and 3rd gen), 8
];

export function splashPixels(screen: IphoneScreen): { width: number; height: number } {
  return { width: screen.width * screen.ratio, height: screen.height * screen.ratio };
}

export function splashPath(screen: IphoneScreen): string {
  const { width, height } = splashPixels(screen);
  return `splash/apple-splash-${width}x${height}.png`;
}

export function splashMedia(screen: IphoneScreen): string {
  return (
    `(device-width: ${screen.width}px) and (device-height: ${screen.height}px) and ` +
    `(-webkit-device-pixel-ratio: ${screen.ratio}) and (orientation: portrait)`
  );
}
