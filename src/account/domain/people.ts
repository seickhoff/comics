export interface Joiner {
  readonly name: string;
  readonly email: string;
}

export interface Member extends Joiner {
  readonly id: string;
  readonly isAdmin: boolean;
}

export interface Person extends Member {
  /** Absent until they first save their collection. */
  readonly lastSavedAt?: number;
}

export interface Invitee {
  readonly name: string;
  readonly isAdmin: boolean;
}

export interface Invite extends Invitee {
  readonly id: string;
  readonly expiresAt: number;
}

export interface People {
  readonly members: readonly Person[];
  readonly invites: readonly Invite[];
}

export interface IssuedLink {
  readonly url: string;
  readonly expiresAt: number;
}

/** A one-time link just made. The server keeps only its hash, so it can be shown only now. */
export interface FreshLink extends IssuedLink {
  readonly title: string;
  readonly note: string;
}

const LINK_TERMS = "Works once, for 7 days.";

export function describeInvite(link: IssuedLink, { name }: Invitee): FreshLink {
  return { ...link, title: `Invite for ${name}`, note: LINK_TERMS };
}

export function describeDeviceLink(link: IssuedLink): FreshLink {
  return { ...link, title: "Add a device", note: `Open it on the other device. ${LINK_TERMS}` };
}

export function describeReplacement(link: IssuedLink, { name }: Person): FreshLink {
  return {
    ...link,
    title: `New passkey for ${name}`,
    note: `${LINK_TERMS} Using it turns off their old passkeys.`,
  };
}
