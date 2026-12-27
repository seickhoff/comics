import { useState, type FormEvent } from "react";
import type { Invitee } from "../../account/domain/people";
import { MAX_NAME_LENGTH } from "../../account/ui/limits.constants";
import { Group, SwitchRow } from "../List";
import { Sheet } from "../Sheet";

interface InviteSheetProps {
  onClose: () => void;
  onInvite: (invitee: Invitee) => void;
}

export function InviteSheet({ onClose, onInvite }: InviteSheetProps) {
  const [name, setName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const isNamed = name.trim().length > 0;
  const invite = () => isNamed && onInvite({ name: name.trim(), isAdmin });
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    invite();
  };

  return (
    <Sheet full title="Invite" onClose={onClose} action={{ label: "Create", run: invite, disabled: !isNamed }}>
      <form onSubmit={onSubmit}>
        <Group note="You get a link to send them. They set up their own passkey and start with an empty collection.">
          <label className="field-row">
            <span className="field-row__label">Name</span>
            <input
              className="field-row__input"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              autoCapitalize="words"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <SwitchRow label="Admin" detail="Can invite and remove people" checked={isAdmin} onChange={setIsAdmin} />
        </Group>
      </form>
    </Sheet>
  );
}
