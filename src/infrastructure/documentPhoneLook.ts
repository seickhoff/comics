import { APPEARANCES, type Appearance, type PhoneLook } from "../shared/application/ports";

const STORAGE_KEY = "comics-appearance";
const PHONE_SHELL = "ios";
const [AUTOMATIC, LIGHT, DARK] = APPEARANCES;

/** Marks the page with data attributes that the phone's style sheets look for. Desktop never sees them. */
export class DocumentPhoneLook implements PhoneLook {
  readonly #prefersLight = window.matchMedia("(prefers-color-scheme: light)");
  /** How many screens want the look right now, so one leaving never strips it from the next one arriving. */
  #wearers = 0;

  wear(): () => void {
    this.#wearers += 1;
    const { dataset } = document.documentElement;
    dataset.shell = PHONE_SHELL;
    if (isHomeScreenApp()) dataset.homeScreen = "";
    this.#showAppearance();
    this.#prefersLight.addEventListener("change", this.#showAppearance);
    return () => this.#takeOff();
  }

  chosenAppearance(): Appearance {
    const saved = readStorage();
    return APPEARANCES.find((appearance) => appearance === saved) ?? AUTOMATIC;
  }

  chooseAppearance(appearance: Appearance): void {
    writeStorage(appearance);
    this.#showAppearance();
  }

  readonly #showAppearance = (): void => {
    const chosen = this.chosenAppearance();
    const automatic = this.#prefersLight.matches ? LIGHT : DARK;
    document.documentElement.dataset.theme = chosen === AUTOMATIC ? automatic : chosen;
  };

  #takeOff(): void {
    this.#wearers -= 1;
    if (this.#wearers > 0) return;
    this.#prefersLight.removeEventListener("change", this.#showAppearance);
    delete document.documentElement.dataset.shell;
    delete document.documentElement.dataset.theme;
  }
}

/** iOS marks a Home Screen app on `navigator`; its display-mode query can stay false. */
function isHomeScreenApp(): boolean {
  const isIosStandalone = "standalone" in navigator && navigator.standalone === true;
  return isIosStandalone || window.matchMedia("(display-mode: standalone)").matches;
}

function readStorage(): string | undefined {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function writeStorage(appearance: Appearance): void {
  try {
    localStorage.setItem(STORAGE_KEY, appearance);
  } catch (error) {
    console.warn("Could not keep the appearance on this device", error);
  }
}
