import type { CollectionEdit, DraftStore } from "../collection/application/ports";

/** Storage can be blocked or full. Then edits live only as long as the app is open, as they would without it. */
export class LocalDrafts implements DraftStore {
  find(memberId: string): CollectionEdit | undefined {
    try {
      const text = localStorage.getItem(keyFor(memberId));
      return text ? (JSON.parse(text) as CollectionEdit) : undefined;
    } catch {
      return undefined;
    }
  }

  keep(memberId: string, edit: CollectionEdit): void {
    try {
      localStorage.setItem(keyFor(memberId), JSON.stringify(edit));
    } catch (error) {
      console.warn("Could not keep unsaved edits on this device", error);
    }
  }

  clear(memberId: string): void {
    try {
      localStorage.removeItem(keyFor(memberId));
    } catch {
      // Storage is blocked, so there was no draft either.
    }
  }
}

function keyFor(memberId: string): string {
  return `comics-draft-${memberId}`;
}
