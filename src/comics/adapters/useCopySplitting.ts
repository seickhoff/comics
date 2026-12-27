import { useToast } from "../../context/ToastContext";
import { useAppContext } from "../../hooks/useAppContext";
import type { ComicBook } from "../../interfaces/ComicBook";
import { normalizeComicBook } from "../../utils/normalizeComicBook";
import { generateUUID } from "../../utils/uuid";
import { applySplit, splitOffCopy } from "../domain/splitting";

const NOTICE = {
  title: "Copy Split Off",
  body: "This copy now has its own row. Set its condition, version and value.",
  bg: "success",
};

/** Gives one copy its own row, then opens it for editing. */
export function useCopySplitting(open: (copy: ComicBook) => void): (edited: ComicBook) => void {
  const { setJsonData } = useAppContext();
  const { addToast } = useToast();
  return (edited) => {
    const split = splitOffCopy(normalizeComicBook(edited), generateUUID());
    setJsonData((comics) => applySplit(comics, split));
    open(split.copy);
    addToast(NOTICE);
  };
}
