import { PencilSimple, Trash } from "@phosphor-icons/react";
import { ICON_SIZE } from "../sizes.constants";

interface SelectionToolbarProps {
  hasSelection: boolean;
  isAllSelected: boolean;
  onToggleAll: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Takes the tab bar's place while comics are being chosen. */
export function SelectionToolbar(props: SelectionToolbarProps) {
  const { hasSelection, isAllSelected, onToggleAll, onEdit, onDelete } = props;
  return (
    <div className="tab-bar tab-bar--tools" role="toolbar" aria-label="Selected comics">
      <button type="button" className="text-button" onClick={onToggleAll}>
        {isAllSelected ? "Select none" : "Select all"}
      </button>
      <button type="button" className="text-button" disabled={!hasSelection} onClick={onEdit}>
        <PencilSimple size={ICON_SIZE.button} aria-hidden="true" /> Edit
      </button>
      <button type="button" className="text-button text-button--danger" disabled={!hasSelection} onClick={onDelete}>
        <Trash size={ICON_SIZE.button} aria-hidden="true" /> Delete
      </button>
    </div>
  );
}
