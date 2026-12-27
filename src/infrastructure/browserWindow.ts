import type { AppWindow } from "../account/application/ports";
import type { CancelTimer, Confirmation, Timer } from "../shared/application/ports";

const HOME = "/";

export class BrowserWindow implements AppWindow, Confirmation, Timer {
  startOver(): void {
    window.location.replace(HOME);
  }

  isGiven(question: string): boolean {
    return window.confirm(question);
  }

  after(milliseconds: number, action: () => void): CancelTimer {
    const timer = window.setTimeout(action, milliseconds);
    return () => window.clearTimeout(timer);
  }
}
