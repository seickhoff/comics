import { applyBatchCredits } from "../comics/domain/batchCredits";
import { dropStaleCover } from "../comics/domain/cover";
import { ComicBook } from "../interfaces/ComicBook";
import { normalizeComicBook } from "../utils/normalizeComicBook";
import { getComicKey } from "../utils/comicKeys";
import { BATCH_MARKERS } from "../config/constants";

interface UseComicDataUpdatesProps {
  tableData: ComicBook[];
  setTableData: React.Dispatch<React.SetStateAction<ComicBook[]>>;
  setJsonData: (data: ComicBook[]) => void;
  selectedKeys: Set<string>;
  setSelectedKeys: (keys: Set<string>) => void;
  isBatchMode: boolean;
  setShowEditModal: (show: boolean) => void;
  setSelectedComic: (comic: ComicBook | null) => void;
  setIsBatchMode: (mode: boolean) => void;
}

const isEmptyValue = (value: unknown): boolean => {
  return value === undefined || value === null || value === "";
};

const shouldClearField = (value: unknown): boolean => {
  return value === BATCH_MARKERS.CLEAR_TEXT;
};

export function useComicDataUpdates({
  tableData,
  setTableData,
  setJsonData,
  selectedKeys,
  setSelectedKeys,
  isBatchMode,
  setShowEditModal,
  setSelectedComic,
  setIsBatchMode,
}: UseComicDataUpdatesProps) {
  const handleSave = (updatedComic: ComicBook, _isLastInBulk: boolean = false, appendComments: boolean = false) => {
    if (isBatchMode && selectedKeys.size > 0) {
      // Batch update: apply changes to all selected comics
      const updateFunction = (prev: ComicBook[]) =>
        prev.map((c) => {
          const key = getComicKey(c);
          if (selectedKeys.has(key)) {
            // Merge updates, only overwrite non-empty fields
            const updated = { ...c };
            (Object.keys(updatedComic) as (keyof ComicBook)[]).forEach((field) => {
              const newValue = updatedComic[field];

              if (field === "creators") {
                updated.creators = applyBatchCredits(c.creators ?? [], updatedComic.creators ?? []);
                return;
              }

              // Special handling for comments field in append mode
              if (field === "comments" && appendComments && newValue && !shouldClearField(newValue)) {
                const existingComment = c.comments || "";
                const newComment = String(newValue);
                // Add space before appending only if existing comment is not empty
                updated.comments = existingComment ? `${existingComment} ${newComment}` : newComment;
              }
              // Check if user wants to clear this field
              else if (shouldClearField(newValue)) {
                (updated[field] as string | number | undefined) = "";
              }
              // Empty strings mean "no change" in batch mode
              else if (!isEmptyValue(newValue)) {
                (updated[field] as typeof newValue) = newValue;
              }
            });
            return dropStaleCover({ before: c, after: normalizeComicBook(updated) });
          }
          return c;
        });

      setTableData(updateFunction);
      setJsonData(updateFunction(tableData));
      setSelectedKeys(new Set());
    } else {
      // Single update - normalize the entire comic
      const normalized = normalizeComicBook(updatedComic);
      const key = getComicKey(normalized);
      const replaceEdited = (c: ComicBook) =>
        getComicKey(c) === key ? dropStaleCover({ before: c, after: normalized }) : c;
      setTableData((prev) => prev.map(replaceEdited));
      setJsonData(tableData.map(replaceEdited));
    }

    setShowEditModal(false);
    setSelectedComic(null);
    setIsBatchMode(false);
  };

  return { handleSave };
}
