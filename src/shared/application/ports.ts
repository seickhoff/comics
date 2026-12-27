export type CancelTimer = () => void;

export interface Timer {
  after(milliseconds: number, action: () => void): CancelTimer;
}

/** Asks the person to confirm something that cannot be undone. */
export interface Confirmation {
  isGiven(question: string): boolean;
}

export const APPEARANCES = ["automatic", "light", "dark"] as const;
export type Appearance = (typeof APPEARANCES)[number];

/** The iPhone look of the whole page. Light or dark is this device's choice, so it is not in the collection. */
export interface PhoneLook {
  /** Puts the look on, and answers with a way to take it off again. */
  wear(): () => void;
  chosenAppearance(): Appearance;
  chooseAppearance(appearance: Appearance): void;
}
