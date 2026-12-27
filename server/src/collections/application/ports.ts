import type { CollectionDocument, StoredCollection } from "../domain/collection.ts";

export interface CollectionRecord {
  readonly memberId: string;
  readonly revision: number;
  readonly document: CollectionDocument;
  readonly savedAt: number;
}

export interface CollectionGateway {
  load(memberId: string): StoredCollection;
  revisionOf(memberId: string): number;
  save(record: CollectionRecord): void;
}
