import { useId } from "react";
import { CaretUpDown } from "@phosphor-icons/react";
import { ICON_SIZE } from "../sizes.constants";

export interface InputHints {
  inputMode?: "numeric" | "decimal" | "text";
  autoCapitalize?: "words" | "none";
  placeholder?: string;
}

interface TextRowProps extends InputHints {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
}

export function TextRow({ label, value, onChange, suggestions = [], ...hints }: TextRowProps) {
  const listId = useId();
  const hasSuggestions = suggestions.length > 0;
  return (
    <label className="field-row">
      <span className="field-row__label">{label}</span>
      <input
        className="field-row__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        list={hasSuggestions ? listId : undefined}
        autoComplete="off"
        {...hints}
      />
      {hasSuggestions && <Suggestions id={listId} options={suggestions} />}
    </label>
  );
}

export interface Choice {
  readonly value: string;
  readonly label: string;
}

interface ChoiceRowProps {
  label: string;
  value: string;
  choices: readonly Choice[];
  onChange: (value: string) => void;
}

/** A field with a fixed set of answers, which opens the iPhone's own picker. */
export function ChoiceRow({ label, value, choices, onChange }: ChoiceRowProps) {
  return (
    <label className="field-row">
      <span className="field-row__label">{label}</span>
      <select className="field-row__input" value={value} onChange={(event) => onChange(event.target.value)}>
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      <CaretUpDown className="field-row__caret" size={ICON_SIZE.chevron} aria-hidden="true" />
    </label>
  );
}

export function Suggestions({ id, options }: { id: string; options: string[] }) {
  return (
    <datalist id={id}>
      {options.map((option) => (
        <option key={option} value={option} />
      ))}
    </datalist>
  );
}
