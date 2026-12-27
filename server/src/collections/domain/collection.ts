import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";

/** The web app's own JSON document. The server only needs to know that it holds comics. */
export interface CollectionDocument {
  readonly comics: readonly unknown[];
}

export interface StoredCollection {
  /** Goes up by one on every save. */
  readonly revision: number;
  /** Absent until the first save. */
  readonly document?: CollectionDocument;
}

export const NEVER_SAVED: StoredCollection = { revision: 0 };

/** An out-of-date device must not undo newer edits. */
export function refuseOutdated(baseRevision: number, currentRevision: number): void {
  if (baseRevision !== currentRevision) {
    throw new Refusal(REFUSAL.conflict, "This collection was changed on another device.");
  }
}
