import { ArrowsDownUp, FunnelSimple, MagnifyingGlass, Newspaper, X, XCircle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { COMICS, describeCount, formatDollars, spokenTitle, totalDollars } from "../../comics/domain/comicFormat";
import { describeFilter, NO_FILTERS } from "../../comics/domain/filters";
import { useAppContext } from "../../hooks/useAppContext";
import type { ColumnKey } from "../../interfaces/ComicBook";
import { KEY } from "../keys.constants";
import { ROUTE } from "../routes.constants";
import { ICON_SIZE } from "../sizes.constants";
import type { ComicList } from "./useComicList";

interface ListActionsProps {
  list: ComicList;
  onFilter: () => void;
  onSort: () => void;
}

export function ListActions({ list, onFilter, onSort }: ListActionsProps) {
  return (
    <>
      <Link to={ROUTE.overstreet} className="icon-tile" aria-label="Overstreet report">
        <Newspaper size={ICON_SIZE.button} weight="bold" />
      </Link>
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
    </>
  );
}

interface ListHeaderProps {
  list: ComicList;
  /** Absent while already choosing comics. */
  onSelect?: () => void;
}

/** Search, the filters in use, and what the list adds up to. */
export function ListHeader({ list, onSelect }: ListHeaderProps) {
  return (
    <>
      <SearchField search={list.search} onChange={list.setSearch} />
      {list.filterKeys.length > 0 && <FilterChips filterKeys={list.filterKeys} />}
      <div className="list-status">
        <p className="tally">
          {describeCount(list.comics.length, COMICS)} · {formatDollars(totalDollars(list.comics))}
        </p>
        {onSelect && (
          <button type="button" className="bar-text-button" onClick={onSelect}>
            Select
          </button>
        )}
      </div>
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
    <div className="filter-bar">
      <div className="filter-chips">
        {filterKeys.map((key) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-label={`Remove ${key} filter`}
            onClick={() => setFilters((now) => ({ ...now, [key]: "" }))}
          >
            {labelOf(key)}: {spokenTitle(describeFilter(filters[key]))}
            <X size={ICON_SIZE.small} weight="bold" aria-hidden="true" />
          </button>
        ))}
      </div>
      {filterKeys.length > 1 && (
        <button
          type="button"
          className="bar-text-button"
          aria-label="Clear all filters"
          onClick={() => setFilters(NO_FILTERS)}
        >
          Clear
        </button>
      )}
    </div>
  );
}
