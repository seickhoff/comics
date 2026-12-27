import { useState } from "react";
import { KEY } from "../keys.constants";

interface SettingRowProps {
  label: string;
  value: string;
  inputMode?: "numeric";
  /** Text that is not accepted is dropped, and the old value shows again. */
  onCommit: (text: string) => void;
}

/** Saves when the member leaves the field. */
export function SettingRow({ label, value, inputMode, onCommit }: SettingRowProps) {
  const [draft, setDraft] = useState(value);
  const [isEditing, setIsEditing] = useState(false);
  const startEditing = () => {
    setDraft(value);
    setIsEditing(true);
  };
  const finish = () => {
    if (draft !== value) onCommit(draft);
    setIsEditing(false);
  };

  return (
    <label className="field-row">
      <span className="field-row__label">{label}</span>
      <input
        className="field-row__input"
        value={isEditing ? draft : value}
        inputMode={inputMode}
        autoComplete="off"
        autoCapitalize="none"
        onFocus={startEditing}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={finish}
        onKeyDown={(event) => event.key === KEY.enter && event.currentTarget.blur()}
      />
    </label>
  );
}
