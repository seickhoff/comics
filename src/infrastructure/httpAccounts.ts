import type {
  InviteServer,
  Joining,
  PasskeyAnswer,
  PasskeyLinkPreview,
  PasskeyLinkServer,
  PasskeyPrompt,
  PeopleServer,
  SessionServer,
} from "../account/application/ports";
import type { Invitee, IssuedLink, Member, People } from "../account/domain/people";
import type { HttpClient } from "./httpClient";

export function httpSessions(http: HttpClient): SessionServer {
  return {
    currentMember: () => http.get<Member>("/me"),
    askToSignIn: () => http.post<PasskeyPrompt>("/session/challenge"),
    signIn: (answer) => http.post<Member>("/session", answer),
    signOut: () => http.delete("/session"),
  };
}

export function httpInvites(http: HttpClient): InviteServer {
  return {
    preview: (token) => http.get<Invitee>(`/invites/${token}`),
    askToJoin: ({ token, joiner }) => http.post<PasskeyPrompt>(`/invites/${token}/challenge`, joiner),
    join: ({ token, joiner }: Joining, answer: PasskeyAnswer) =>
      http.post<Member>(`/invites/${token}/accept`, { ...joiner, ...answer }),
  };
}

export function httpPasskeyLinks(http: HttpClient): PasskeyLinkServer {
  return {
    preview: (token) => http.get<PasskeyLinkPreview>(`/passkey-links/${token}`),
    askToRedeem: (token) => http.post<PasskeyPrompt>(`/passkey-links/${token}/challenge`),
    redeem: (token, answer) => http.post<Member>(`/passkey-links/${token}/redeem`, answer),
    issueForOwnDevice: () => http.post<IssuedLink>("/me/passkey-links"),
  };
}

export function httpPeople(http: HttpClient): PeopleServer {
  return {
    list: () => http.get<People>("/admin/people"),
    invite: (invitee) => http.post<IssuedLink>("/admin/invites", invitee),
    cancelInvite: (id) => http.delete(`/admin/invites/${id}`),
    replacePasskeys: (memberId) => http.post<IssuedLink>(`/admin/members/${memberId}/passkey-links`),
    changeRole: ({ id, isAdmin }) => http.put<void>(`/admin/members/${id}/admin`, { isAdmin }),
    remove: (memberId) => http.delete(`/admin/members/${memberId}`),
  };
}
