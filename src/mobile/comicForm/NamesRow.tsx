import { X } from "@phosphor-icons/react";
import { BATCH_MARKERS } from "../../config/constants";
import { SwitchRow } from "../List";
import { ICON_SIZE } from "../sizes.constants";
import { NameInput } from "./NameInput";

const CLEAR = BATCH_MARKERS.CLEAR_FIELD;

interface NamesRowProps {
  label: string;
  names: string[];
  onChange: (names: string[]) => void;
  suggestions: string[];
  isBatch: boolean;
}

/** People as chips, such as a comic's writers. */
export function NamesRow({ label, names, onChange, suggestions, isBatch }: NamesRowProps) {
  const isClearing = names.includes(CLEAR);
  return (
    <div className="names-row">
      <span className="field-row__label">{label}</span>
      {!isClearing && (
        <>
          <NameChips names={names} onChange={onChange} />
          <NameInput
            label={`Add ${label.toLowerCase()}`}
            placeholder={isBatch && names.length === 0 ? "No change" : "Add a name"}
            names={{ known: suggestions, chosen: names }}
            onAdd={(name) => !names.includes(name) && onChange([...names, name])}
          />
        </>
      )}
      {isBatch && (
        <SwitchRow
          label={`Clear all ${label.toLowerCase()}`}
          checked={isClearing}
          onChange={(checked) => onChange(checked ? [CLEAR] : [])}
        />
      )}
    </div>
  );
}

function NameChips({ names, onChange }: Pick<NamesRowProps, "names" | "onChange">) {
  return (
    names.length > 0 && (
      <span className="names-row__chips">
        {names.map((name) => (
          <button
            type="button"
            key={name}
            className="chip"
            aria-label={`Remove ${name}`}
            onClick={() => onChange(names.filter((other) => other !== name))}
          >
            {name} <X size={ICON_SIZE.small} weight="bold" aria-hidden="true" />
          </button>
        ))}
      </span>
    )
  );
}
