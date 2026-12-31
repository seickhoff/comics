import type { Express } from "express";
import { LinkPresenter } from "./accounts/adapters/link-presenter.ts";
import { Invitations } from "./accounts/application/invitations.ts";
import { PasskeyCeremonies } from "./accounts/application/passkey-ceremonies.ts";
import { PasskeyLinks } from "./accounts/application/passkey-links.ts";
import { People } from "./accounts/application/people.ts";
import { Sessions } from "./accounts/application/sessions.ts";
import { Collections } from "./collections/application/collections.ts";
import { CoverFiles } from "./infrastructure/covers/cover-files.ts";
import type { Configuration } from "./infrastructure/configuration.ts";
import { SqliteUnitOfWork, type Db } from "./infrastructure/persistence/database.ts";
import { SqliteCeremonies } from "./infrastructure/persistence/sqlite-ceremonies.ts";
import { SqliteCollections } from "./infrastructure/persistence/sqlite-collections.ts";
import { SqliteInvites } from "./infrastructure/persistence/sqlite-invites.ts";
import { SqliteMembers } from "./infrastructure/persistence/sqlite-members.ts";
import { SqlitePasskeyLinks } from "./infrastructure/persistence/sqlite-passkey-links.ts";
import { SqlitePasskeys } from "./infrastructure/persistence/sqlite-passkeys.ts";
import { SqliteSessions } from "./infrastructure/persistence/sqlite-sessions.ts";
import { RandomSecrets } from "./infrastructure/security/random-secrets.ts";
import { WebAuthnAuthority } from "./infrastructure/security/webauthn-authority.ts";
import { adminRoutes } from "./infrastructure/web/admin-routes.ts";
import { collectionRoutes } from "./infrastructure/web/collection-routes.ts";
import { coverRoutes } from "./infrastructure/web/cover-routes.ts";
import { Gate } from "./infrastructure/web/gate.ts";
import { inviteRoutes } from "./infrastructure/web/invite-routes.ts";
import { passkeyLinkRoutes } from "./infrastructure/web/passkey-link-routes.ts";
import { SessionCookie } from "./infrastructure/web/session-cookie.ts";
import { sessionRoutes } from "./infrastructure/web/session-routes.ts";
import { createWebApp } from "./infrastructure/web/web-app.ts";
import type { Clock } from "./shared/application/ports.ts";

export interface Foundations {
  readonly db: Db;
  readonly configuration: Configuration;
  readonly clock: Clock;
}

export type UseCases = ReturnType<typeof createUseCases>;

export function createUseCases(foundations: Foundations) {
  const { clock } = foundations;
  const gateways = createGateways(foundations);
  const ceremonies = new PasskeyCeremonies({ ...gateways, clock });
  const sessions = new Sessions({ ...gateways, sessions: gateways.openSessions, ceremonies, clock });
  const shared = { ...gateways, ceremonies, sessions, clock };
  return {
    sessions,
    invitations: new Invitations(shared),
    passkeyLinks: new PasskeyLinks(shared),
    people: new People({ ...gateways, clock }),
    collections: new Collections({ ...gateways, clock }),
  };
}

export function createApp(useCases: UseCases, configuration: Configuration): Express {
  const cookie = new SessionCookie({ secure: configuration.cookieSecure });
  const gate = new Gate({ sessions: useCases.sessions, cookie });
  const presenter = new LinkPresenter(configuration.appOrigin);
  const dependencies = { ...useCases, gate, presenter };
  return createWebApp([
    sessionRoutes(dependencies),
    inviteRoutes(dependencies),
    passkeyLinkRoutes(dependencies),
    collectionRoutes(dependencies),
    coverRoutes({ covers: new CoverFiles(configuration.dataDir), gate }),
    adminRoutes(dependencies),
  ]);
}

function createGateways({ db, configuration }: Foundations) {
  const members = new SqliteMembers(db);
  return {
    members,
    directory: members,
    openSessions: new SqliteSessions(db),
    invites: new SqliteInvites(db),
    links: new SqlitePasskeyLinks(db),
    passkeys: new SqlitePasskeys(db),
    ceremonies: new SqliteCeremonies(db),
    collections: new SqliteCollections(db),
    unitOfWork: new SqliteUnitOfWork(db),
    secrets: new RandomSecrets(),
    authority: new WebAuthnAuthority({ host: configuration.passkeyHost, origin: configuration.appOrigin }),
  };
}
