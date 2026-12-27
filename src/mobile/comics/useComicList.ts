import { useDeferredValue, useMemo, useState } from "react";
import { activeFilterKeys, NO_FILTERS } from "../../comics/domain/filters";
import { indexComics, searchComics } from "../../comics/domain/search";
import { useAppContext } from "../../hooks/useAppContext";
import { useTableFiltering } from "../../hooks/useTableFiltering";
import { useTableSorting } from "../../hooks/useTableSorting";
import type { ComicBook } from "../../interfaces/ComicBook";
import { sortComics } from "../../utils/comicSorting";

const TABLE_ID = "main-comics-table-mobile";

export type ComicList = ReturnType<typeof useComicList>;

/** The comics to show: filtered, searched, then sorted. */
export function useComicList() {
  const { filters, setFilters } = useAppContext();
  const [search, setSearch] = useState("");
  const { comics, sorting } = useSorted(useFound(search));
  const filterKeys = activeFilterKeys(filters);

  return {
    comics,
    sorting,
    search,
    setSearch,
    filterKeys,
    showAll: () => {
      setSearch("");
      setFilters(NO_FILTERS);
    },
    /** Changes whenever a different list is showing. */
    viewKey: JSON.stringify([search, filters, sorting.sortConfig]),
  };
}

function useFound(search: string): ComicBook[] {
  const { jsonData, mobileColumns, filters, useOrFiltering } = useAppContext();
  const { filteredData } = useTableFiltering({
    data: jsonData,
    visibleColumns: mobileColumns,
    filters,
    useOrFiltering,
  });
  const index = useMemo(() => indexComics(filteredData), [filteredData]);
  return searchComics(index, useDeferredValue(search));
}

function useSorted(found: ComicBook[]) {
  const { mobileTableSortConfig: tableSortConfig, setMobileTableSortConfig: setTableSortConfig } = useAppContext();
  const table = useTableSorting({ tableId: TABLE_ID, data: found, tableSortConfig, setTableSortConfig });
  const { sortConfig, toggleSort, sortedData } = table;
  const reset = () => setTableSortConfig((now) => ({ ...now, [TABLE_ID]: [] }));
  const comics = sortConfig.length > 0 ? sortedData : sortComics(found);
  return { comics, sorting: { sortConfig, toggleSort, reset } };
}
