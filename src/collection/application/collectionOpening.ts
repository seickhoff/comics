import type { WakeUpCall } from "../../shared/application/wakeUpCall";
import { fingerprint, isOlderFormat, restoreDocument, type CollectionDocument } from "../domain/collectionDocument";
import type { CollectionServer, DraftStore } from "./ports";

export interface OpenedCollection {
  readonly memberId: string;
  readonly revision: number;
  readonly document: CollectionDocument;
  /** The document holds edits from this device that never reached the server. */
  readonly hasUnsavedEdits: boolean;
}

export interface Opening {
  readonly collection: OpenedCollection;
  /** Edits waiting here were older than the saved collection, or from an older version of the app, so they could not be kept. */
  readonly droppedEdits: boolean;
}

export interface CollectionOpeningDependencies {
  readonly server: CollectionServer;
  readonly drafts: DraftStore;
  readonly wakeUpCall: WakeUpCall;
}

/** Loads a member's collection, together with any edits still waiting on this device. */
export class CollectionOpening {
  readonly #deps: CollectionOpeningDependencies;

  constructor(dependencies: CollectionOpeningDependencies) {
    this.#deps = dependencies;
  }

  async open(memberId: string): Promise<Opening> {
    const { drafts, server, wakeUpCall } = this.#deps;
    const { revision, document } = await wakeUpCall.place(() => server.load());
    const draft = drafts.find(memberId);
    if (draft?.baseRevision === revision && !isOlderFormat(draft.document, document)) {
      const edited = restoreDocument(draft.document);
      return { collection: { memberId, revision, document: edited, hasUnsavedEdits: true }, droppedEdits: false };
    }
    drafts.clear(memberId);
    const saved = restoreDocument(document);
    // The same content means the save did arrive, and only its answer was lost.
    const droppedEdits = !!draft && fingerprint(restoreDocument(draft.document)) !== fingerprint(saved);
    return { collection: { memberId, revision, document: saved, hasUnsavedEdits: false }, droppedEdits };
  }
}
