import { X } from "@phosphor-icons/react";
import {
  CREDIT_SECTIONS,
  hasCredit,
  nameCreators,
  namesIn,
  ROLE_LABELS,
  toggleRole,
  type Credit,
  type CreditSectionKey,
} from "../../comics/domain/credits";
import { BATCH_MARKERS } from "../../config/constants";
import { SwitchRow } from "../List";
import { ICON_SIZE } from "../sizes.constants";
import { NameInput } from "./NameInput";

const CLEAR = BATCH_MARKERS.CLEAR_FIELD;

interface CreditsRowProps {
  section: CreditSectionKey;
  /** All of the comic's credits, not only this section's. */
  credits: Credit[];
  onChange: (credits: Credit[]) => void;
  suggestions: string[];
  isBatch: boolean;
}

/** One section of a comic's credits, such as its writers. */
export function CreditsRow({ section, credits, onChange, suggestions, isBatch }: CreditsRowProps) {
  const { title } = CREDIT_SECTIONS[section];
  const names = namesIn(credits, section);
  const isClearing = names.includes(CLEAR);
  const setNames = (changed: string[]) => onChange(nameCreators(credits, { section, names: changed }));
  return (
    <div className="names-row">
      <span className="field-row__label">{title}</span>
      {!isClearing && (
        <>
          <People {...{ section, credits, names, onChange }} onNamesChange={setNames} />
          <NameInput
            label={`Add ${title.toLowerCase()}`}
            placeholder={isBatch && names.length === 0 ? "No change" : "Add a name"}
            names={{ known: suggestions, chosen: names }}
            onAdd={(name) => !names.includes(name) && setNames([...names, name])}
          />
        </>
      )}
      {isBatch && (
        <SwitchRow
          label={`Clear all ${title.toLowerCase()}`}
          checked={isClearing}
          onChange={(checked) => setNames(checked ? [CLEAR] : [])}
        />
      )}
    </div>
  );
}

interface PeopleProps extends Pick<CreditsRowProps, "section" | "credits" | "onChange"> {
  names: string[];
  onNamesChange: (names: string[]) => void;
}

/** People as chips. Where a section tells roles apart, each has a line of their own to choose them on. */
function People({ section, credits, names, onChange, onNamesChange }: PeopleProps) {
  if (names.length === 0) return undefined;
  const remove = (name: string) => onNamesChange(names.filter((other) => other !== name));
  const { specific } = CREDIT_SECTIONS[section];
  if (specific.length === 0) {
    return (
      <span className="names-row__chips">
        {names.map((name) => (
          <PersonChip key={name} name={name} onRemove={remove} />
        ))}
      </span>
    );
  }
  return (
    <div className="credit-lines">
      {names.map((name) => (
        <div key={name} className="credit-line" role="group" aria-label={name}>
          <PersonChip name={name} onRemove={remove} />
          {specific.map((role) => (
            <button
              type="button"
              key={role}
              className="chip"
              aria-pressed={hasCredit(credits, { name, role })}
              onClick={() => onChange(toggleRole(credits, { name, role }))}
            >
              {ROLE_LABELS[role]}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function PersonChip({ name, onRemove }: { name: string; onRemove: (name: string) => void }) {
  return (
    <button type="button" className="chip" aria-label={`Remove ${name}`} onClick={() => onRemove(name)}>
      {name} <X size={ICON_SIZE.small} weight="bold" aria-hidden="true" />
    </button>
  );
}
