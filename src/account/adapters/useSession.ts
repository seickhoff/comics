import { useCallback, useEffect, useState } from "react";
import type { Opening } from "../../collection/application/collectionOpening";
import { useToast } from "../../context/ToastContext";
import { useServices, type Services } from "../../shared/adapters/services";
import { messageOf } from "../../shared/adapters/useAction";
import { FAILURE, isFailure } from "../../shared/domain/serverFailure";
import type { Member } from "../domain/people";
import { DROPPED_EDITS } from "../../collection/adapters/syncNotices";

export const SESSION = {
  opening: "opening",
  signedOut: "signed-out",
  failed: "failed",
  open: "open",
  expired: "expired",
} as const;

export interface OpenSession extends Pick<Opening, "collection"> {
  readonly state: typeof SESSION.open;
  readonly member: Member;
}

type Session =
  | { readonly state: typeof SESSION.opening }
  | { readonly state: typeof SESSION.signedOut }
  | { readonly state: typeof SESSION.expired }
  | { readonly state: typeof SESSION.failed; readonly message: string }
  | OpenSession;

/** Who is signed in, and their collection. */
export function useSession() {
  const services = useServices();
  const { addToast } = useToast();
  const [session, setSession] = useState<Session>({ state: SESSION.opening });

  const open = useCallback(async () => {
    setSession({ state: SESSION.opening });
    try {
      const { member, collection, droppedEdits } = await enter(services);
      if (droppedEdits) addToast(DROPPED_EDITS);
      setSession({ state: SESSION.open, member, collection });
    } catch (error) {
      setSession(closedSession(error));
    }
  }, [addToast, services]);

  useEffect(() => void open(), [open]);

  const expire = useCallback(() => setSession({ state: SESSION.expired }), []);
  return { session, open, expire };
}

async function enter({ opening, sessions, wakeUpCall }: Services): Promise<Opening & { member: Member }> {
  const member = await wakeUpCall.place(() => sessions.currentMember());
  return { member, ...(await opening.open(member.id)) };
}

function closedSession(error: unknown): Session {
  if (isFailure(error, FAILURE.signedOut)) return { state: SESSION.signedOut };
  return { state: SESSION.failed, message: messageOf(error) };
}
