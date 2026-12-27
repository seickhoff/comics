import { useId } from "react";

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

export function Suggestions({ id, options }: { id: string; options: string[] }) {
  return (
    <datalist id={id}>
      {options.map((option) => (
        <option key={option} value={option} />
      ))}
    </datalist>
  );
}
