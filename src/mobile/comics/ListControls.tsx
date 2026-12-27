import { ArrowsDownUp, FunnelSimple, MagnifyingGlass, X, XCircle } from "@phosphor-icons/react";
import { COMICS, describeCount, formatDollars, totalDollars } from "../../comics/domain/comicFormat";
import { describeFilter } from "../../comics/domain/filters";
import { useAppContext } from "../../hooks/useAppContext";
import type { ColumnKey } from "../../interfaces/ComicBook";
import { KEY } from "../keys.constants";
import { ICON_SIZE } from "../sizes.constants";
import type { ComicList } from "./useComicList";

interface ListActionsProps {
  list: ComicList;
  onFilter: () => void;
  onSort: () => void;
  onSelect: () => void;
}

export function ListActions({ list, onFilter, onSort, onSelect }: ListActionsProps) {
  return (
    <>
      <button
        type="button"
        className="icon-tile"
        aria-label="Filter"
        data-on={list.filterKeys.length > 0 || undefined}
        onClick={onFilter}
      >
        <FunnelSimple size={ICON_SIZE.button} weight="bold" />
      </button>
      <button
        type="button"
        className="icon-tile"
        aria-label="Sort"
        data-on={list.sorting.sortConfig.length > 0 || undefined}
        onClick={onSort}
      >
        <ArrowsDownUp size={ICON_SIZE.button} weight="bold" />
      </button>
      <button type="button" className="bar-button" onClick={onSelect}>
        Select
      </button>
    </>
  );
}

/** Search, the filters in use, and what the list adds up to. */
export function ListHeader({ list }: { list: ComicList }) {
  return (
    <>
      <SearchField search={list.search} onChange={list.setSearch} />
      {list.filterKeys.length > 0 && <FilterChips filterKeys={list.filterKeys} />}
      <p className="tally">
        {describeCount(list.comics.length, COMICS)} · {formatDollars(totalDollars(list.comics))}
      </p>
    </>
  );
}

function SearchField({ search, onChange }: { search: string; onChange: (search: string) => void }) {
  return (
    <label className="search">
      <MagnifyingGlass size={ICON_SIZE.inline} aria-hidden="true" />
      <input
        type="search"
        value={search}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search comics"
        aria-label="Search comics"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="search"
        onKeyDown={(event) => event.key === KEY.enter && event.currentTarget.blur()}
      />
      {search && (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")}>
          <XCircle size={ICON_SIZE.inline} weight="fill" />
        </button>
      )}
    </label>
  );
}

function FilterChips({ filterKeys }: { filterKeys: ColumnKey[] }) {
  const { filters, setFilters, mobileColumns } = useAppContext();
  const labelOf = (key: ColumnKey) => mobileColumns.find((column) => column.key === key)?.label;
  return (
    <div className="filter-chips">
      {filterKeys.map((key) => (
        <button
          key={key}
          type="button"
          className="chip"
          aria-label={`Remove ${key} filter`}
          onClick={() => setFilters((now) => ({ ...now, [key]: "" }))}
        >
          {labelOf(key)}: {describeFilter(filters[key])}
          <X size={ICON_SIZE.small} weight="bold" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
