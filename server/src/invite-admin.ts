/** `npm run invite:admin`: prints a link that makes a new admin, using the comics.db in DATA_DIR. */
import { createServices } from "./app.ts";
import { readConfig } from "./config.ts";
import { openDatabase } from "./database.ts";

const config = readConfig(process.env);
const db = openDatabase(config.dataDir);
const { url } = createServices(db, config).accounts.invite({ name: "", isAdmin: true });
db.close();
console.info(`Open this link within 7 days to create an admin account:\n${url}`);
