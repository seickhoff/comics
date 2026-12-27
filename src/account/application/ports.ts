import type { Invitee, IssuedLink, Joiner, Member, People } from "../domain/people";

export interface PasskeyPrompt {
  readonly ceremonyId: string;
  readonly options: unknown;
}

export interface PasskeyAnswer {
  readonly ceremonyId: string;
  readonly response: unknown;
}

/** This device's own passkey prompt. */
export interface PasskeyDevice {
  create(prompt: PasskeyPrompt): Promise<PasskeyAnswer>;
  sign(prompt: PasskeyPrompt): Promise<PasskeyAnswer>;
}

export interface SessionServer {
  currentMember(): Promise<Member>;
  askToSignIn(): Promise<PasskeyPrompt>;
  signIn(answer: PasskeyAnswer): Promise<Member>;
  signOut(): Promise<void>;
}

export interface Joining {
  readonly token: string;
  readonly joiner: Joiner;
}

export interface InviteServer {
  preview(token: string): Promise<Invitee>;
  askToJoin(joining: Joining): Promise<PasskeyPrompt>;
  join(joining: Joining, answer: PasskeyAnswer): Promise<Member>;
}

export interface PasskeyLinkPreview {
  readonly name: string;
  readonly replaces: boolean;
}

export interface PasskeyLinkServer {
  preview(token: string): Promise<PasskeyLinkPreview>;
  askToRedeem(token: string): Promise<PasskeyPrompt>;
  redeem(token: string, answer: PasskeyAnswer): Promise<Member>;
  issueForOwnDevice(): Promise<IssuedLink>;
}

export interface PeopleServer {
  list(): Promise<People>;
  invite(invitee: Invitee): Promise<IssuedLink>;
  cancelInvite(id: string): Promise<void>;
  replacePasskeys(memberId: string): Promise<IssuedLink>;
  changeRole(member: Pick<Member, "id" | "isAdmin">): Promise<void>;
  remove(memberId: string): Promise<void>;
}

export const SHARE_OUTCOME = { shared: "shared", copied: "copied" } as const;
export type ShareOutcome = (typeof SHARE_OUTCOME)[keyof typeof SHARE_OUTCOME];

export interface LinkSharer {
  share(link: { title: string; url: string }): Promise<ShareOutcome>;
}

export interface AppWindow {
  /** A full load, so nothing stays on screen from whoever was signed in before. */
  startOver(): void;
}
