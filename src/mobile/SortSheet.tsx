import { ArrowDown, ArrowUp } from "@phosphor-icons/react";
import { useAppContext } from "../hooks/useAppContext";
import type { ComicBook } from "../interfaces/ComicBook";
import { SORT_DIRECTION, type SortConfig } from "../interfaces/Settings";
import { ButtonRow, Group } from "./List";
import { Sheet } from "./Sheet";
import { ICON_SIZE } from "./sizes.constants";

interface SortSheetProps {
  sortConfig: SortConfig;
  toggleSort: (key: keyof ComicBook) => void;
  reset: () => void;
  onClose: () => void;
}

export function SortSheet({ sortConfig, toggleSort, reset, onClose }: SortSheetProps) {
  const { mobileColumns } = useAppContext();
  const isSorted = sortConfig.length > 0;
  return (
    <Sheet
      title="Sort"
      onClose={onClose}
      closeLabel="Done"
      action={isSorted ? { label: "Reset", run: reset } : undefined}
    >
      <Group note="Tap once for ascending, twice for descending, and again to turn off. The numbers show which field is sorted first. With none chosen, comics go by title, volume, type and issue.">
        {mobileColumns.map(({ key, label }) => {
          const index = sortConfig.findIndex((sort) => sort.key === key);
          const isDescending = sortConfig[index]?.direction === SORT_DIRECTION.descending;
          return (
            <ButtonRow
              key={key}
              label={label}
              tone={index >= 0 ? "accent" : undefined}
              value={
                index >= 0 && (
                  <span className="sort-mark" aria-label={`${isDescending ? "Descending" : "Ascending"}, ${index + 1}`}>
                    {isDescending ? (
                      <ArrowDown size={ICON_SIZE.inline} weight="bold" />
                    ) : (
                      <ArrowUp size={ICON_SIZE.inline} weight="bold" />
                    )}
                    {sortConfig.length > 1 && index + 1}
                  </span>
                )
              }
              onClick={() => toggleSort(key)}
            />
          );
        })}
      </Group>
    </Sheet>
  );
}
