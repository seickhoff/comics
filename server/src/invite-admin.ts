/** `npm run invite:admin`: prints a link that makes a new admin, using the comics.db in DATA_DIR. */
import { LinkPresenter } from "./accounts/adapters/link-presenter.ts";
import { LINK_LIFETIME_DAYS, NEW_ADMIN } from "./accounts/domain/links.ts";
import { createUseCases } from "./composition.ts";
import { readConfiguration } from "./infrastructure/configuration.ts";
import { openDatabase } from "./infrastructure/persistence/database.ts";

const configuration = readConfiguration(process.env);
const db = openDatabase(configuration.dataDir);
const issued = createUseCases({ db, configuration, clock: Date }).invitations.issue(NEW_ADMIN);
db.close();
const { url } = new LinkPresenter(configuration.appOrigin).inviteLink(issued);
console.info(`Open this link within ${LINK_LIFETIME_DAYS} days to create an admin account:\n${url}`);
