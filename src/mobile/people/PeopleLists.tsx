import { useMember } from "../../account/adapters/memberContext";
import type { Invite, Person } from "../../account/domain/people";
import { ButtonRow, Group, Row } from "../List";
import { formatDay } from "./formatDay";

const UNNAMED_INVITEE = "First admin";

interface MembersGroupProps {
  members: readonly Person[];
  onOpen: (person: Person) => void;
}

export function MembersGroup({ members, onOpen }: MembersGroupProps) {
  const me = useMember();
  return (
    <Group note="Each person has their own private collection.">
      {members.map((person) =>
        person.id === me.id ? (
          <Row key={person.id} label={`${person.name} (you)`} detail={person.email} value="Admin" />
        ) : (
          <ButtonRow
            key={person.id}
            label={person.name}
            detail={person.email}
            value={person.isAdmin ? "Admin" : undefined}
            onClick={() => onOpen(person)}
          />
        )
      )}
    </Group>
  );
}

interface InvitesGroupProps {
  invites: readonly Invite[];
  onCancel: (invite: Invite) => void;
}

export function InvitesGroup({ invites, onCancel }: InvitesGroupProps) {
  return (
    <Group title="Invited" note="Tap an invite to cancel it.">
      {invites.map((invite) => (
        <ButtonRow
          key={invite.id}
          label={invite.name || UNNAMED_INVITEE}
          detail={`Expires ${formatDay(invite.expiresAt)}`}
          value={invite.isAdmin ? "Admin" : undefined}
          onClick={() => onCancel(invite)}
        />
      ))}
    </Group>
  );
}
