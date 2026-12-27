import { useEffect, useState } from "react";
import { useServices } from "../../shared/adapters/services";
import { useAppContext } from "../../hooks/useAppContext";
import { getComicKey } from "../../utils/comicKeys";
import { ComicRows } from "../comics/ComicRows";
import { ListActions, ListHeader } from "../comics/ListControls";
import { SelectionToolbar } from "../comics/SelectionToolbar";
import { useComicDeletion, useComicEditing } from "../comics/useComicEditing";
import { useComicList } from "../comics/useComicList";
import { ComicSheet } from "../comicForm/ComicSheet";
import { EmptyScreen } from "../EmptyCollection";
import { FilterSheet } from "../FilterSheet";
import { Screen } from "../Screen";
import { SortSheet } from "../SortSheet";

const SHEET = { none: "none", filter: "filter", sort: "sort" } as const;
type OpenSheet = (typeof SHEET)[keyof typeof SHEET];

interface ComicsScreenProps {
  isSelecting: boolean;
  setIsSelecting: (isSelecting: boolean) => void;
  onAdd: () => void;
}

export function ComicsScreen({ onAdd, ...selecting }: ComicsScreenProps) {
  const { jsonData } = useAppContext();
  if (jsonData.length === 0) return <EmptyScreen title="Comics" onAdd={onAdd} />;
  return <ComicsList {...selecting} />;
}

function ComicsList({ isSelecting, setIsSelecting }: Omit<ComicsScreenProps, "onAdd">) {
  const list = useComicList();
  const editing = useComicEditing({ comics: list.comics, onBatchSaved: () => setIsSelecting(false) });
  const stopSelecting = useStopSelecting(setIsSelecting);
  const [openSheet, setOpenSheet] = useState<OpenSheet>(SHEET.none);
  const closeSheet = () => setOpenSheet(SHEET.none);

  const doneButton = (
    <button type="button" className="bar-button" onClick={stopSelecting}>
      Done
    </button>
  );
  const listActions = (
    <ListActions
      list={list}
      onFilter={() => setOpenSheet(SHEET.filter)}
      onSort={() => setOpenSheet(SHEET.sort)}
      onSelect={() => setIsSelecting(true)}
    />
  );

  return (
    <>
      <Screen
        title={isSelecting ? `${editing.selectedKeys.size} selected` : "Comics"}
        actions={isSelecting ? doneButton : listActions}
        pinned={<ListHeader list={list} />}
      >
        <ComicRows list={list} editing={editing} isSelecting={isSelecting} />
      </Screen>
      {isSelecting && <SelectedComicsTools editing={editing} comics={list.comics} onDone={stopSelecting} />}
      {editing.sheet && <ComicSheet {...editing.sheet} />}
      {openSheet === SHEET.filter && <FilterSheet onClose={closeSheet} />}
      {openSheet === SHEET.sort && <SortSheet {...list.sorting} onClose={closeSheet} />}
    </>
  );
}

interface SelectedComicsToolsProps extends Pick<ReturnType<typeof useComicList>, "comics"> {
  editing: ReturnType<typeof useComicEditing>;
  onDone: () => void;
}

function SelectedComicsTools({ editing, comics, onDone }: SelectedComicsToolsProps) {
  const { confirmation } = useServices();
  const deleteComics = useComicDeletion();
  const { selectedKeys } = editing;
  const hasSelection = selectedKeys.size > 0;

  const deleteSelected = () => {
    if (!confirmation.isGiven(`Delete ${selectedKeys.size} selected comics?`)) return;
    deleteComics(selectedKeys);
    onDone();
  };

  return (
    <SelectionToolbar
      hasSelection={hasSelection}
      isAllSelected={hasSelection && comics.every((comic) => selectedKeys.has(getComicKey(comic)))}
      onToggleAll={editing.toggleSelectAll}
      onEdit={editing.handleEditSelected}
      onDelete={deleteSelected}
    />
  );
}

/** Choosing also ends when the screen is left. */
function useStopSelecting(setIsSelecting: ComicsScreenProps["setIsSelecting"]): () => void {
  const { setSelectedKeys } = useAppContext();
  const [stop] = useState(() => () => {
    setIsSelecting(false);
    setSelectedKeys(new Set());
  });
  useEffect(() => stop, [stop]);
  return stop;
}
