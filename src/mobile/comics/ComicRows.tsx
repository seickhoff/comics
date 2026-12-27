import type { ComicBook } from "../../interfaces/ComicBook";
import { getComicKey } from "../../utils/comicKeys";
import { useShowMore } from "../useShowMore";
import { ComicRow } from "./ComicRow";
import { useComicDeletion, type useComicEditing } from "./useComicEditing";
import type { ComicList } from "./useComicList";

interface ComicRowsProps {
  list: ComicList;
  editing: ReturnType<typeof useComicEditing>;
  isSelecting: boolean;
}

export function ComicRows({ list, editing, isSelecting }: ComicRowsProps) {
  const { shown, sentinel } = useShowMore({ items: list.comics, viewKey: list.viewKey });
  const deleteComics = useComicDeletion();
  const selectionOf = (comic: ComicBook) => ({
    isSelected: editing.selectedKeys.has(getComicKey(comic)),
    toggle: (event: React.MouseEvent) => editing.toggleSelection(getComicKey(comic), event),
  });

  if (list.comics.length === 0) return <NothingFound onShowAll={list.showAll} />;
  return (
    <>
      <ul className="comic-list">
        {shown.map((comic) => (
          <ComicRow
            key={getComicKey(comic)}
            comic={comic}
            onOpen={() => editing.handleRowClick(comic)}
            onDelete={() => deleteComics(new Set([getComicKey(comic)]))}
            selection={isSelecting ? selectionOf(comic) : undefined}
          />
        ))}
      </ul>
      {sentinel}
    </>
  );
}

function NothingFound({ onShowAll }: { onShowAll: () => void }) {
  return (
    <div className="empty">
      <p>No comics match.</p>
      <button type="button" className="button" onClick={onShowAll}>
        Show all comics
      </button>
    </div>
  );
}
