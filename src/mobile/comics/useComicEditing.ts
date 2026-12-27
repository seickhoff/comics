import { useCopySplitting } from "../../comics/adapters/useCopySplitting";
import { FORM_MODE, type ComicSubmission } from "../../comics/adapters/useComicForm";
import { Deletion } from "../../comics/domain/deletion";
import { useToast } from "../../context/ToastContext";
import { useAppContext } from "../../hooks/useAppContext";
import { useComicDataUpdates } from "../../hooks/useComicDataUpdates";
import { useTableSelection } from "../../hooks/useTableSelection";
import type { ComicBook } from "../../interfaces/ComicBook";

const UNDO_MS = 6000;

interface ComicEditingOptions {
  readonly comics: ComicBook[];
  readonly onBatchSaved: () => void;
}

/** Choosing comics from the list, and editing one or many of them. */
export function useComicEditing({ comics, onBatchSaved }: ComicEditingOptions) {
  const { jsonData, setJsonData, selectedKeys, setSelectedKeys, setHandleBatchEdit } = useAppContext();
  const shared = { tableData: jsonData, selectedKeys, setSelectedKeys };
  const selection = useTableSelection({ ...shared, sortedData: comics, setHandleBatchEdit });
  const { handleSave } = useComicDataUpdates({ ...shared, ...selection, setTableData: setJsonData, setJsonData });
  const { selectedComic, isBatchMode, showEditModal, setShowEditModal } = selection;

  const save = submitTo(handleSave, isBatchMode ? onBatchSaved : undefined);
  const split = useCopySplitting(selection.handleRowClick);
  const sheet = showEditModal &&
    selectedComic && {
      mode: FORM_MODE.edit,
      existingComics: jsonData,
      initialComic: selectedComic,
      batchCount: isBatchMode ? selectedKeys.size : undefined,
      onSubmit: save,
      onSplit: isBatchMode ? undefined : split,
      onClose: () => setShowEditModal(false),
    };

  return { ...selection, selectedKeys, sheet };
}

type HandleSave = ReturnType<typeof useComicDataUpdates>["handleSave"];

function submitTo(handleSave: HandleSave, onSaved?: () => void) {
  return ({ comic, isLastInRun, appendsComments }: ComicSubmission) => {
    handleSave(comic, isLastInRun, appendsComments);
    onSaved?.();
  };
}

export function useComicDeletion(): (keys: ReadonlySet<string>) => void {
  const { jsonData, setJsonData } = useAppContext();
  const { addToast } = useToast();
  return (keys) => {
    const deletion = new Deletion(jsonData, keys);
    setJsonData(deletion.remaining);
    const undo = { label: "Undo", run: () => setJsonData((now) => deletion.undoIn(now)) };
    addToast({ body: deletion.describe(), delay: UNDO_MS, action: undo });
  };
}
