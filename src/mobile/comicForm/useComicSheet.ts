import { useEffect, useRef, useState } from "react";
import { FORM_MODE, useComicForm, type ComicFormOptions } from "../../comics/adapters/useComicForm";

export interface ComicSheetOptions extends ComicFormOptions {
  /** How many comics a batch edit changes. Absent when there is just one. */
  readonly batchCount?: number;
}

export type ComicSheetForm = ReturnType<typeof useComicSheet>;

/** The comic form as the phone shows it, with its title and Save button. */
export function useComicSheet({ batchCount = 0, ...options }: ComicSheetOptions) {
  const form = useComicForm(options);
  const run = useRunChoice(form.setEndingIssue);
  const submitLatest = useSubmitAfterBlur(form.submit);
  const isAdding = options.mode === FORM_MODE.add;
  const isBatch = batchCount > 0;
  const isComplete = !!form.comic.title?.trim() && (!run.isRun || form.bulkAddCount > 0);
  const canSave = isBatch || isComplete;

  return {
    ...form,
    ...run,
    ...{ batchCount, isAdding, isBatch, canSave },
    save: () => canSave && submitLatest(),
    title: titleOf({ isAdding, batchCount }),
    saveLabel: saveLabelOf({ isAdding, count: run.isRun ? form.bulkAddCount : 1 }),
    /** What an empty field means while editing many comics. */
    emptyHint: isBatch ? "No change" : undefined,
  };
}

/** Whether a run of issues is being added instead of one. Changing it clears the last issue. */
function useRunChoice(setEndingIssue: (issue: string) => void) {
  const [isRun, setIsRun] = useState(false);
  const toggleRun = () => {
    setIsRun(!isRun);
    setEndingIssue("");
  };
  return { isRun, toggleRun };
}

/** Tapping a button on iPhone leaves the field focused, so this finishes a half-typed name before saving. */
function useSubmitAfterBlur(submit: () => void): () => void {
  const latest = useRef(submit);
  useEffect(() => {
    latest.current = submit;
  });
  return () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.setTimeout(() => latest.current());
  };
}

function titleOf({ isAdding, batchCount }: { isAdding: boolean; batchCount: number }): string {
  if (batchCount > 0) return `Edit ${batchCount}`;
  return isAdding ? "Add Comic" : "Edit Comic";
}

function saveLabelOf({ isAdding, count }: { isAdding: boolean; count: number }): string {
  if (!isAdding) return "Save";
  return count > 1 ? `Add ${count}` : "Add";
}
