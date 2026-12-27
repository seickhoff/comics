import { useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { X } from "@phosphor-icons/react";
import { BATCH_MARKERS } from "../../config/constants";
import { KEY } from "../keys.constants";
import { SwitchRow } from "../List";
import { ICON_SIZE } from "../sizes.constants";
import { Suggestions } from "./FieldRows";

const CLEAR = BATCH_MARKERS.CLEAR_FIELD;
const SEPARATOR = ",";
/** What Safari calls choosing a suggestion. Other browsers give it no name at all. */
const PICKED_SUGGESTION = "insertReplacementText";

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
            suggestions={suggestions.filter((name) => !names.includes(name))}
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

interface NameInputProps {
  label: string;
  placeholder: string;
  suggestions: string[];
  onAdd: (name: string) => void;
}

/** A name is added by return, by a comma, by picking a suggestion, or by moving on. */
function NameInput({ label, placeholder, suggestions, onAdd }: NameInputProps) {
  const listId = useId();
  const [typed, setTyped] = useState("");

  const finish = (text: string) => {
    const name = text.replaceAll(SEPARATOR, "").trim();
    if (name) onAdd(name);
    setTyped("");
  };
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    const isFinished = text.includes(SEPARATOR) || (wasPicked(event) && suggestions.includes(text));
    if (isFinished) finish(text);
    else setTyped(text);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== KEY.enter || !typed.trim()) return;
    event.preventDefault();
    finish(typed);
  };

  return (
    <>
      <input
        className="names-row__input"
        aria-label={label}
        value={typed}
        list={listId}
        placeholder={placeholder}
        autoCapitalize="words"
        autoComplete="off"
        onChange={onChange}
        onKeyDown={onKeyDown}
        onBlur={() => finish(typed)}
      />
      <Suggestions id={listId} options={suggestions} />
    </>
  );
}

/** Choosing a suggestion replaces the text in one go, where typing "Stan Lee" passes through "Stan". */
function wasPicked(event: ChangeEvent<HTMLInputElement>): boolean {
  const { inputType } = event.nativeEvent as InputEvent;
  return !inputType || inputType === PICKED_SUGGESTION;
}
