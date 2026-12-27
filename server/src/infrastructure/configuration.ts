export interface Configuration {
  readonly port: number;
  readonly dataDir: string;
  /** Where the web app is served; invite links start here. */
  readonly appOrigin: string;
  /** Passkeys belong to this host. Changing it makes every existing passkey unusable. */
  readonly passkeyHost: string;
  /** Browsers drop Secure cookies on plain http, which is what local development uses. */
  readonly cookieSecure: boolean;
  /** Lets the first admin join a fresh deployment. */
  readonly adminInviteToken?: string;
}

type Environment = Readonly<Record<string, string | undefined>>;

const DEFAULT_PORT = 8788;
const MAX_PORT = 65_535;
const DEFAULT_DATA_DIR = "./.data";
const DEFAULT_APP_ORIGIN = "http://localhost:5181";
const MIN_ADMIN_TOKEN_LENGTH = 32;
const HTTPS = "https:";

export function readConfiguration(env: Environment): Configuration {
  const appUrl = new URL(env.APP_ORIGIN || DEFAULT_APP_ORIGIN);
  return {
    port: portIn(env),
    dataDir: env.DATA_DIR || DEFAULT_DATA_DIR,
    appOrigin: appUrl.origin,
    passkeyHost: appUrl.hostname,
    cookieSecure: appUrl.protocol === HTTPS,
    adminInviteToken: adminInviteTokenIn(env),
  };
}

function portIn(env: Environment): number {
  const port = Number(env.PORT || DEFAULT_PORT);
  const isPort = Number.isInteger(port) && port >= 0 && port <= MAX_PORT;
  if (!isPort) throw new Error(`PORT is not a port number: ${env.PORT}`);
  return port;
}

function adminInviteTokenIn(env: Environment): string | undefined {
  const token = env.ADMIN_INVITE_TOKEN || undefined;
  if (token && token.length < MIN_ADMIN_TOKEN_LENGTH) {
    throw new Error(`ADMIN_INVITE_TOKEN must be at least ${MIN_ADMIN_TOKEN_LENGTH} characters`);
  }
  return token;
}
