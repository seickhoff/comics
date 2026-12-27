import { createApp, createUseCases } from "./composition.ts";
import { readConfiguration } from "./infrastructure/configuration.ts";
import { openDatabase } from "./infrastructure/persistence/database.ts";

const SHUTDOWN_SIGNALS = ["SIGTERM", "SIGINT"] as const;

const configuration = readConfiguration(process.env);
const db = openDatabase(configuration.dataDir);
const useCases = createUseCases({ db, configuration, clock: Date });
if (configuration.adminInviteToken) useCases.invitations.openForFirstAdmin(configuration.adminInviteToken);

const server = createApp(useCases, configuration).listen(configuration.port, announce);

for (const signal of SHUTDOWN_SIGNALS) process.once(signal, shutDown);

/** Express reports a failed start, such as a port already in use, through this same callback. */
function announce(failure?: Error): void {
  if (failure) throw failure;
  console.info(`Comics API listening on port ${configuration.port}`);
}

function shutDown(): void {
  server.close(() => db.close());
  server.closeIdleConnections();
}
