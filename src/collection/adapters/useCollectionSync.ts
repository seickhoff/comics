import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { useBeforeUnloadPrompt } from "../../hooks/useBeforeUnloadPrompt";
import { useServices } from "../../shared/adapters/services";
import type { OpenedCollection } from "../application/collectionOpening";
import { CollectionSync, SAVE_STATE, type SaveState } from "../application/collectionSync";
import type { CollectionDocument } from "../domain/collectionDocument";
import { OVERWRITTEN_EDITS } from "./syncNotices";

const HIDDEN: DocumentVisibilityState = "hidden";

interface CollectionSyncOptions {
  readonly opened: OpenedCollection;
  /** The document as it is on screen now. */
  readonly document: CollectionDocument;
  /** Puts a newer document from the server on screen. Must not change between renders. */
  readonly show: (document: CollectionDocument) => void;
  /** Must not change between renders. */
  readonly onSignedOut: () => void;
}

export function useCollectionSync({ opened, document, show, onSignedOut }: CollectionSyncOptions) {
  const { syncing } = useServices();
  const { addToast } = useToast();
  const [sync] = useState(() => new CollectionSync(syncing, opened));
  const [saveState, setSaveState] = useState<SaveState>(opened.hasUnsavedEdits ? SAVE_STATE.unsaved : SAVE_STATE.saved);

  useEffect(() => {
    const reportOverwrite = () => addToast(OVERWRITTEN_EDITS);
    sync.listen({ changeState: setSaveState, show, reportOverwrite, endSession: onSignedOut });
  }, [sync, show, addToast, onSignedOut]);
  useEffect(() => sync.edit(document), [sync, document]);
  useEffect(() => () => sync.stop(), [sync]);
  useVisibility(sync);
  useBeforeUnloadPrompt(useCallback(() => sync.hasUnsavedEdits(), [sync]));

  return { saveState, saveNow: useCallback(() => sync.saveNow(), [sync]) };
}

function useVisibility(sync: CollectionSync): void {
  useEffect(() => {
    const onChange = () => void (document.visibilityState === HIDDEN ? sync.pause() : sync.resume());
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [sync]);
}
