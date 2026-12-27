import { useCallback, useEffect, useState } from "react";
import { useServices } from "../../shared/adapters/services";
import { useAction } from "../../shared/adapters/useAction";
import {
  describeInvite,
  describeReplacement,
  type FreshLink,
  type Invite,
  type Invitee,
  type People,
  type Person,
} from "../domain/people";

const NOBODY_YET: People = { members: [], invites: [] };
const UNNAMED_INVITEE = "the first admin";

/** Everything an admin can do with people, for the phone and desktop screens. */
export function usePeople() {
  const { people: server } = useServices();
  const { people, pending, error, change } = usePeopleList();
  const [freshLink, setFreshLink] = useState<FreshLink>();
  const confirmed = useConfirmed();

  return {
    people,
    pending,
    error,
    freshLink,
    clearLink: () => setFreshLink(undefined),
    invite: (invitee: Invitee) =>
      change(async () => setFreshLink(describeInvite(await server.invite(invitee), invitee))),
    replacePasskeys: (person: Person) =>
      change(async () => setFreshLink(describeReplacement(await server.replacePasskeys(person.id), person))),
    changeRole: (person: Person) => change(() => server.changeRole(person)),
    cancelInvite: ({ id, name }: Invite) =>
      confirmed(`Cancel the invite for ${name || UNNAMED_INVITEE}?`, () => change(() => server.cancelInvite(id))),
    remove: ({ id, name }: Person) => confirmed(removalWarning(name), () => change(() => server.remove(id))),
  };
}

/** The list of people, loaded again after every change. */
function usePeopleList() {
  const { people: server } = useServices();
  const [people, setPeople] = useState(NOBODY_YET);
  const { pending, error, run } = useAction();
  const load = useCallback(async () => setPeople(await server.list()), [server]);

  useEffect(() => {
    void run(load);
    // Once, when the screen opens. `run` is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  const change = (action: () => Promise<void>) => run(() => action().then(load));
  return { people, pending, error, change };
}

function useConfirmed() {
  const { confirmation } = useServices();
  return async (question: string, action: () => Promise<void>) => {
    if (confirmation.isGiven(question)) await action();
  };
}

function removalWarning(name: string): string {
  return `Remove ${name}? This permanently deletes their account and their collection.`;
}
