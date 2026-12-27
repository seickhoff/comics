import type { RankedItem } from "../comics/domain/rankings";
import { useAppContext } from "../hooks/useAppContext";
import { ComicSheet } from "./comicForm/ComicSheet";
import { useComicEditing } from "./comics/useComicEditing";
import { useShowComics } from "./useShowComics";

const nothingToFinish = () => {};

/** A single comic opens right here. Anything else, such as a writer, shows its comics in the list. */
export function useOpenRankedItem() {
  const { jsonData } = useAppContext();
  const editing = useComicEditing({ comics: jsonData, onBatchSaved: nothingToFinish });
  const showComics = useShowComics();

  const open = ({ comic, filters }: RankedItem) => (comic ? editing.handleRowClick(comic) : showComics(filters));
  return { open, sheet: editing.sheet && <ComicSheet {...editing.sheet} /> };
}
