import { useState } from "react";
import { useAppContext } from "../hooks/useAppContext";
import { ColumnKey } from "../interfaces/ComicBook";
import { describeFilter, NO_FILTERS, type Filters } from "../comics/domain/filters";
import { Group } from "./List";
import { Segments } from "./Segments";
import { Sheet } from "./Sheet";

const MATCH = { all: "all", any: "any" } as const;
const MATCH_OPTIONS = [
  { value: MATCH.all, label: "Match all" },
  { value: MATCH.any, label: "Match any" },
];

/** One filter per field. Patterns work as they do on desktop. */
export function FilterSheet({ onClose }: { onClose: () => void }) {
  const { mobileColumns, filters, setFilters, useOrFiltering, setUseOrFiltering } = useAppContext();
  const [draft, setDraft] = useState<Filters>(filters);
  const [useOr, setUseOr] = useState(useOrFiltering);

  const apply = () => {
    setFilters(draft);
    setUseOrFiltering(useOr);
    onClose();
  };
  const change = (key: ColumnKey, value: string) => setDraft((now) => ({ ...now, [key]: value }));

  return (
    <Sheet full title="Filter" onClose={onClose} action={{ label: "Apply", run: apply }}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply();
        }}
      >
        <Segments
          label="Comics must match"
          options={MATCH_OPTIONS}
          value={useOr ? MATCH.any : MATCH.all}
          onChange={(value) => setUseOr(value === MATCH.any)}
        />
        <Group note="Type part of a word, or a pattern such as ^198 for the 1980s.">
          {mobileColumns.map(({ key, label }) => (
            <label key={key} className="field-row">
              <span className="field-row__label">{label}</span>
              <FilterInput pattern={draft[key] ?? ""} onChange={(value) => change(key, value)} />
            </label>
          ))}
        </Group>
        <button type="button" className="button button--wide" data-kind="quiet" onClick={() => setDraft(NO_FILTERS)}>
          Clear all filters
        </button>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}

/** Shows an exact filter from Summary or Heatmap in plain words until it is edited. */
function FilterInput({ pattern, onChange }: { pattern: string; onChange: (pattern: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <input
      type="search"
      className="field-row__input"
      value={isEditing ? pattern : describeFilter(pattern)}
      placeholder="Any"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      onFocus={() => setIsEditing(true)}
      onBlur={() => setIsEditing(false)}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
