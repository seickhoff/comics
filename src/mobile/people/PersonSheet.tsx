import type { Person } from "../../account/domain/people";
import { ButtonRow, Group, Row, SwitchRow } from "../List";
import { Sheet } from "../Sheet";
import { formatDay } from "./formatDay";

interface PersonSheetProps {
  person: Person;
  disabled: boolean;
  onClose: () => void;
  onNewPasskey: () => void;
  onChangeRole: (person: Person) => void;
  onRemove: () => void;
}

export function PersonSheet({ person, disabled, onClose, onNewPasskey, onChangeRole, onRemove }: PersonSheetProps) {
  const lastSaved = person.lastSavedAt ? formatDay(person.lastSavedAt) : "Never";
  return (
    <Sheet title={person.name} onClose={onClose} closeLabel="Done">
      <Group>
        <Row label="Collection last saved" value={lastSaved} />
        <SwitchRow
          label="Admin"
          checked={person.isAdmin}
          disabled={disabled}
          onChange={(isAdmin) => onChangeRole({ ...person, isAdmin })}
        />
      </Group>
      <Group note="For a lost or replaced phone. Using the link turns off their old passkeys.">
        <ButtonRow label="Make a new passkey link" tone="accent" disabled={disabled} onClick={onNewPasskey} />
      </Group>
      <Group>
        <ButtonRow label="Remove person" tone="danger" disabled={disabled} onClick={onRemove} />
      </Group>
    </Sheet>
  );
}
