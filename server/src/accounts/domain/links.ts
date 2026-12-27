import { DAY_MS } from "../../shared/domain/durations.constants.ts";

export const LINK_LIFETIME_DAYS = 7;
export const LINK_LIFETIME_MS = LINK_LIFETIME_DAYS * DAY_MS;

export interface Invitee {
  readonly name: string;
  readonly isAdmin: boolean;
}

/** An admin the deployment invites, whose name is not known yet. */
export const NEW_ADMIN: Invitee = { name: "", isAdmin: true };

export interface Invite extends Invitee {
  readonly id: string;
  readonly expiresAt: number;
}

/** A member's own link adds a device; an admin's link replaces every device the member had. */
export const PASSKEY_LINK = { addsDevice: "adds-device", replacesDevices: "replaces-devices" } as const;

export type PasskeyLinkKind = (typeof PASSKEY_LINK)[keyof typeof PASSKEY_LINK];

export interface PasskeyLink {
  readonly memberId: string;
  readonly kind: PasskeyLinkKind;
  readonly expiresAt: number;
}

export function replacesDevices(link: Pick<PasskeyLink, "kind">): boolean {
  return link.kind === PASSKEY_LINK.replacesDevices;
}
