import { createApp, createServices } from "./app.ts";
import { readConfig } from "./config.ts";
import { openDatabase } from "./database.ts";

const config = readConfig(process.env);
const db = openDatabase(config.dataDir);
const services = createServices(db, config);
if (config.adminInviteToken) services.accounts.addFirstAdminInvite(config.adminInviteToken);

const server = createApp(services, config).listen(config.port, () => {
  console.info(`Comics API listening on port ${config.port}`);
});

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    server.close(() => db.close());
    server.closeIdleConnections();
  });
}
