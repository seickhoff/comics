export interface Config {
  port: number;
  dataDir: string;
  /** Where the web app is served; invite links start here. */
  appOrigin: string;
  /** Passkeys belong to this host. Changing it makes every existing passkey unusable. */
  passkeyHost: string;
  cookieSecure: boolean;
  /** Lets the first admin join a fresh deployment. */
  adminInviteToken?: string;
}

const MIN_ADMIN_TOKEN_LENGTH = 32;

export function readConfig(env: Record<string, string | undefined>): Config {
  const port = Number(env.PORT || 8788);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`PORT is not a port number: ${env.PORT}`);
  const adminInviteToken = env.ADMIN_INVITE_TOKEN || undefined;
  if (adminInviteToken && adminInviteToken.length < MIN_ADMIN_TOKEN_LENGTH) {
    throw new Error(`ADMIN_INVITE_TOKEN must be at least ${MIN_ADMIN_TOKEN_LENGTH} characters`);
  }
  const appUrl = new URL(env.APP_ORIGIN || "http://localhost:5181");
  return {
    port,
    dataDir: env.DATA_DIR || "./.data",
    appOrigin: appUrl.origin,
    passkeyHost: appUrl.hostname,
    cookieSecure: env.COOKIE_SECURE !== "false",
    adminInviteToken,
  };
}
