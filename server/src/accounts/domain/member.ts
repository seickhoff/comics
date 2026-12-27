import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";

export interface Joiner {
  readonly name: string;
  readonly email: string;
}

export interface Member extends Joiner {
  readonly id: string;
  readonly isAdmin: boolean;
}

export interface RoleChange {
  readonly actorId: string;
  readonly memberId: string;
  readonly isAdmin: boolean;
}

export interface Removal {
  readonly actorId: string;
  readonly memberId: string;
}

export function requireAdmin(member: Member): void {
  if (!member.isAdmin) throw new Refusal(REFUSAL.forbidden, "Only an admin can do that.");
}

/** Stops the last admin locking everyone out. */
export function refuseOwnRoleChange({ actorId, memberId }: RoleChange): void {
  if (actorId === memberId) {
    throw new Refusal(REFUSAL.conflict, "Another admin has to change your own admin rights.");
  }
}

export function refuseOwnRemoval({ actorId, memberId }: Removal): void {
  if (actorId === memberId) throw new Refusal(REFUSAL.conflict, "You cannot remove yourself.");
}
