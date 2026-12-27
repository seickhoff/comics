import type { Clock } from "../../shared/application/ports.ts";
import type { Invite } from "../domain/links.ts";
import { refuseOwnRemoval, refuseOwnRoleChange, type Removal, type RoleChange } from "../domain/member.ts";
import { existingMember } from "./existing-member.ts";
import type { InviteGateway, MemberDirectory, MemberGateway, MemberSummary } from "./ports.ts";

export interface PeopleDependencies {
  readonly members: MemberGateway;
  readonly directory: MemberDirectory;
  readonly invites: InviteGateway;
  readonly clock: Clock;
}

/** What an admin sees and does with everyone who has, or is invited to, an account. */
export class People {
  readonly #deps: PeopleDependencies;

  constructor(dependencies: PeopleDependencies) {
    this.#deps = dependencies;
  }

  list(): { members: MemberSummary[]; invites: Invite[] } {
    const { clock, directory, invites } = this.#deps;
    return { members: directory.list(), invites: invites.listOpen(clock.now()) };
  }

  changeRole(change: RoleChange): void {
    refuseOwnRoleChange(change);
    const member = existingMember(this.#deps.members, change.memberId);
    this.#deps.members.update({ ...member, isAdmin: change.isAdmin });
  }

  /** Removes the person along with their collection, passkeys and sessions. */
  remove(removal: Removal): void {
    refuseOwnRemoval(removal);
    existingMember(this.#deps.members, removal.memberId);
    this.#deps.members.remove(removal.memberId);
  }
}
