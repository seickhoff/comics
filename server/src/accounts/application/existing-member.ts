import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import type { Member } from "../domain/member.ts";
import type { MemberGateway } from "./ports.ts";

export function existingMember(members: MemberGateway, id: string): Member {
  const member = members.find(id);
  if (!member) throw new Refusal(REFUSAL.unknown, "There is no such person.");
  return member;
}
