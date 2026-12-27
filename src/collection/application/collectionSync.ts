import type { CancelTimer, Timer } from "../../shared/application/ports";
import { FAILURE, isFailure } from "../../shared/domain/serverFailure";
import { fingerprint, restoreDocument, type CollectionDocument } from "../domain/collectionDocument";
import type { OpenedCollection } from "./collectionOpening";
import type { CollectionServer, DraftStore } from "./ports";

export const SAVE_STATE = { saved: "saved", saving: "saving", unsaved: "unsaved" } as const;
export type SaveState = (typeof SAVE_STATE)[keyof typeof SAVE_STATE];

const SAVE_DELAY_MS = 600;
const RETRY_DELAY_MS = 5000;
const NOTHING_SAVED = "";

export interface SyncListener {
  changeState(state: SaveState): void;
  /** Puts a newer document from the server on screen. */
  show(document: CollectionDocument): void;
  /** This device was out of date, so its last edits gave way to newer ones. */
  reportOverwrite(): void;
  endSession(): void;
}

export interface CollectionSyncDependencies {
  readonly server: CollectionServer;
  readonly drafts: DraftStore;
  readonly timer: Timer;
}

/** Saves every change a moment after it is made, and picks up changes made on other devices. */
export class CollectionSync {
  readonly #deps: CollectionSyncDependencies;
  readonly #memberId: string;
  #listener: SyncListener | undefined;
  #revision: number;
  #current: CollectionDocument;
  #savedContent: string;
  #saving: Promise<boolean> | undefined;
  #cancelTimer: CancelTimer = () => {};

  constructor(dependencies: CollectionSyncDependencies, opened: OpenedCollection) {
    this.#deps = dependencies;
    this.#memberId = opened.memberId;
    this.#revision = opened.revision;
    this.#current = opened.document;
    this.#savedContent = opened.hasUnsavedEdits ? NOTHING_SAVED : fingerprint(opened.document);
  }

  listen(listener: SyncListener): void {
    this.#listener = listener;
  }

  hasUnsavedEdits(): boolean {
    return fingerprint(this.#current) !== this.#savedContent;
  }

  /** Takes the document as it is on screen now. */
  edit(document: CollectionDocument): void {
    this.#current = document;
    this.#saveAfter(SAVE_DELAY_MS);
  }

  stop(): void {
    this.#cancelTimer();
  }

  /** Answers whether everything reached the server. */
  saveNow(): Promise<boolean> {
    this.#saving ??= this.#saveUntilClean().finally(() => {
      this.#saving = undefined;
    });
    return this.#saving;
  }

  /** The app is leaving the screen, and may never come back. */
  async pause(): Promise<void> {
    if (!this.hasUnsavedEdits()) return;
    this.#keepDraft();
    await this.saveNow();
  }

  async resume(): Promise<void> {
    if (this.#isBusy()) {
      await this.saveNow();
      return;
    }
    try {
      await this.#catchUp();
    } catch (error) {
      // Anything else resolves itself at the next save or the next return to the app.
      if (isFailure(error, FAILURE.signedOut)) this.#listener?.endSession();
    }
  }

  #isBusy(): boolean {
    return this.hasUnsavedEdits() || this.#saving !== undefined;
  }

  async #catchUp(): Promise<void> {
    const revision = await this.#deps.server.currentRevision();
    if (revision === this.#revision || this.#isBusy()) return;
    const stored = await this.#deps.server.load();
    // An edit made while the answer was on its way finds any conflict when it is saved.
    if (!this.#isBusy()) this.#adopt(stored.revision, restoreDocument(stored.document));
  }

  async #saveUntilClean(): Promise<boolean> {
    this.#cancelTimer();
    try {
      while (this.hasUnsavedEdits()) await this.#saveCurrent();
      this.#settle();
      return true;
    } catch (error) {
      return this.#recoverFrom(error);
    }
  }

  async #saveCurrent(): Promise<void> {
    this.#listener?.changeState(SAVE_STATE.saving);
    const document = this.#current;
    this.#revision = await this.#deps.server.save({ baseRevision: this.#revision, document });
    this.#savedContent = fingerprint(document);
  }

  #settle(): void {
    this.#deps.drafts.clear(this.#memberId);
    this.#listener?.changeState(SAVE_STATE.saved);
  }

  async #recoverFrom(error: unknown): Promise<boolean> {
    this.#listener?.changeState(SAVE_STATE.unsaved);
    if (isFailure(error, FAILURE.conflict) && (await this.#giveWay())) return true;
    this.#keepDraft();
    if (isFailure(error, FAILURE.signedOut)) this.#listener?.endSession();
    else this.#saveAfter(RETRY_DELAY_MS);
    return false;
  }

  /** Replaces this device's edits with the newer copy. Answers false when it could not be fetched. */
  async #giveWay(): Promise<boolean> {
    try {
      const stored = await this.#deps.server.load();
      const newer = restoreDocument(stored.document);
      const isOverwriting = fingerprint(newer) !== fingerprint(this.#current);
      this.#adopt(stored.revision, newer);
      if (isOverwriting) this.#listener?.reportOverwrite();
      return true;
    } catch {
      return false;
    }
  }

  #adopt(revision: number, document: CollectionDocument): void {
    const isNews = fingerprint(document) !== fingerprint(this.#current);
    this.#revision = revision;
    this.#current = document;
    this.#savedContent = fingerprint(document);
    this.#settle();
    if (isNews) this.#listener?.show(document);
  }

  #keepDraft(): void {
    this.#deps.drafts.keep(this.#memberId, { baseRevision: this.#revision, document: this.#current });
  }

  #saveAfter(milliseconds: number): void {
    this.#cancelTimer();
    this.#cancelTimer = this.#deps.timer.after(milliseconds, () => {
      if (this.hasUnsavedEdits()) void this.saveNow();
    });
  }
}
