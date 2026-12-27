import { useState } from "react";
import { usePeople } from "../../account/adapters/usePeople";
import type { Invitee, Person } from "../../account/domain/people";
import { FormError } from "../../account/ui/FormError";
import { LinkCard } from "../LinkCard";
import { InviteSheet } from "../people/InviteSheet";
import { InvitesGroup, MembersGroup } from "../people/PeopleLists";
import { PersonSheet } from "../people/PersonSheet";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";

/** Admins only; the server refuses everyone else. */
export function PeopleScreen() {
  const { people, freshLink, pending, error, ...actions } = usePeople();
  const [isInviting, setIsInviting] = useState(false);
  const [openId, setOpenId] = useState<string>();
  const openPerson = people.members.find((person) => person.id === openId);

  const invite = (invitee: Invitee) => {
    setIsInviting(false);
    void actions.invite(invitee);
  };
  const replacePasskeys = (person: Person) => {
    setOpenId(undefined);
    void actions.replacePasskeys(person);
  };
  const inviteButton = (
    <button type="button" className="bar-button" onClick={() => setIsInviting(true)}>
      Invite
    </button>
  );

  return (
    <Screen title="People" back={BACK_TO_MORE} actions={inviteButton}>
      <FormError message={error} />
      {freshLink && <LinkCard link={freshLink} onClose={actions.clearLink} />}
      {people.members.length > 0 && <MembersGroup members={people.members} onOpen={({ id }) => setOpenId(id)} />}
      {people.invites.length > 0 && <InvitesGroup invites={people.invites} onCancel={actions.cancelInvite} />}
      {isInviting && <InviteSheet onClose={() => setIsInviting(false)} onInvite={invite} />}
      {openPerson && (
        <PersonSheet
          person={openPerson}
          disabled={pending}
          onClose={() => setOpenId(undefined)}
          onNewPasskey={() => replacePasskeys(openPerson)}
          onChangeRole={actions.changeRole}
          onRemove={() => actions.remove(openPerson)}
        />
      )}
    </Screen>
  );
}
