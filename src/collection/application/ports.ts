import type { CollectionDocument, SavedDocument } from "../domain/collectionDocument";

export interface StoredCollection {
  /** Goes up by one on every save. */
  readonly revision: number;
  /** Absent until the first save. */
  readonly document?: SavedDocument;
}

export interface CollectionEdit {
  /** The revision the edits were made to. */
  readonly baseRevision: number;
  readonly document: CollectionDocument;
}

export interface CollectionServer {
  load(): Promise<StoredCollection>;
  currentRevision(): Promise<number>;
  /** Answers with the new revision. Refuses edits made to an older one. */
  save(edit: CollectionEdit): Promise<number>;
}

/**
 * Edits that had not reached the server when the app was closed. iOS can end a Home Screen app at any
 * moment, so they wait on the device until the next launch.
 */
export interface DraftStore {
  find(memberId: string): CollectionEdit | undefined;
  keep(memberId: string, edit: CollectionEdit): void;
  clear(memberId: string): void;
}
