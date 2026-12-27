import type { DraftStore } from "../../collection/application/ports";
import type { Confirmation } from "../../shared/application/ports";
import type { AppWindow, SessionServer } from "./ports";

const UNSAVED_WARNING = "Some changes are not saved yet and will be lost. Sign out anyway?";

export interface DepartureDependencies {
  readonly sessions: SessionServer;
  readonly drafts: DraftStore;
  readonly confirmation: Confirmation;
  readonly appWindow: AppWindow;
}

export interface Leaving {
  readonly memberId: string;
  /** Saves what is left, and answers whether everything reached the server. */
  readonly saveNow: () => Promise<boolean>;
}

export class Departure {
  readonly #deps: DepartureDependencies;

  constructor(dependencies: DepartureDependencies) {
    this.#deps = dependencies;
  }

  async signOut({ memberId, saveNow }: Leaving): Promise<void> {
    const { appWindow, confirmation, drafts, sessions } = this.#deps;
    const mayLeave = (await saveNow()) || confirmation.isGiven(UNSAVED_WARNING);
    if (!mayLeave) return;
    await sessions.signOut();
    drafts.clear(memberId);
    appWindow.startOver();
  }
}
