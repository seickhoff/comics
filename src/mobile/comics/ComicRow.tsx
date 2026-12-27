import { memo, type MouseEvent } from "react";
import { CheckCircle, Circle, Trash } from "@phosphor-icons/react";
import { comicDate, formatDollars, issueLabel, publisherLine, spokenTitle } from "../../comics/domain/comicFormat";
import { versionLabel } from "../../comics/domain/version";
import type { ComicBook } from "../../interfaces/ComicBook";
import { ICON_SIZE } from "../sizes.constants";
import { SplitLine } from "../SplitLine";
import { useSwipeToReveal } from "../useSwipeToReveal";

export interface RowSelection {
  readonly isSelected: boolean;
  readonly toggle: (event: MouseEvent) => void;
}

interface ComicRowProps {
  comic: ComicBook;
  onOpen: () => void;
  onDelete: () => void;
  /** Present while choosing comics, when a tap chooses instead of opening. */
  selection?: RowSelection;
}

/** One comic: tap to edit, or swipe left for Delete. */
export const ComicRow = memo(function ComicRow({ comic, onOpen, onDelete, selection }: ComicRowProps) {
  const swipe = useSwipeToReveal();
  const isRevealed = swipe.offset !== 0 && !selection;

  const onClick = (event: MouseEvent) => {
    if (selection) selection.toggle(event);
    else if (swipe.wasSwiped()) return;
    else if (isRevealed) swipe.close();
    else onOpen();
  };

  return (
    <li className="comic-row">
      {isRevealed && (
        <button type="button" className="comic-row__delete" onClick={onDelete}>
          <Trash size={ICON_SIZE.button} weight="fill" aria-hidden="true" /> Delete
        </button>
      )}
      <button
        type="button"
        className="comic-row__front"
        data-dragging={swipe.isDragging || undefined}
        aria-pressed={selection?.isSelected}
        style={isRevealed ? { transform: `translateX(${swipe.offset}px)` } : undefined}
        onClick={onClick}
        {...(selection ? {} : swipe.handlers)}
      >
        {selection && <SelectionMark isSelected={selection.isSelected} />}
        <ComicFace comic={comic} />
      </button>
    </li>
  );
});

function SelectionMark({ isSelected }: { isSelected: boolean }) {
  return (
    <span className="comic-row__mark">
      {isSelected ? <CheckCircle size={ICON_SIZE.mark} weight="fill" /> : <Circle size={ICON_SIZE.mark} />}
    </span>
  );
}

function ComicFace({ comic }: { comic: ComicBook }) {
  const publisher = publisherLine(comic);
  const date = comicDate(comic);
  const version = versionLabel(comic);
  return (
    <>
      <span className="comic-row__text">
        <span className="comic-row__name">
          <SplitLine start={spokenTitle(comic.title) || "Untitled"} end={issueLabel(comic)} />
        </span>
        <span className="comic-row__detail">
          <SplitLine start={publisher} end={publisher && date ? `· ${date}` : date} />
        </span>
        {version && <span className="comic-row__detail">{version}</span>}
      </span>
      <span className="comic-row__side">
        {comic.value && <span className="comic-row__value">{formatDollars(comic.value)}</span>}
        <span className="comic-row__grade">
          {comic.quantity > 1 && `×${comic.quantity} · `}
          {comic.condition}
        </span>
      </span>
    </>
  );
}
