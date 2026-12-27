import { createContext, useContext } from "react";
import type { Member } from "../domain/people";

export const MemberContext = createContext<Member | undefined>(undefined);

/** Whoever is signed in. */
export function useMember(): Member {
  const member = useContext(MemberContext);
  if (!member) throw new Error("useMember must be used within a SessionGate");
  return member;
}
