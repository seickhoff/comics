import { defineRailway, preserve, project, service, volume } from "railway/iac";

const DATA_FOLDER = "/data";
const VOLUME_SIZE_MB = 5000;

/**
 * The comics API on Railway: one service that sleeps when nobody is using it, with every collection in one
 * SQLite file on a volume. Migrations run when the API starts, so there is no pre-deploy step.
 * `railway domain` made its public address once. Deploys come from `railway up` (see the README).
 */
export default defineRailway(() => {
  const data = volume("comics-data", { region: "us-west2", sizeMB: VOLUME_SIZE_MB });
  const api = service("api", {
    build: { builder: "RAILPACK" },
    start: "node src/main.ts",
    healthcheck: "/api/health",
    deploy: { sleepApplication: true },
    volumeMounts: { [DATA_FOLDER]: data },
    env: {
      DATA_DIR: DATA_FOLDER,
      APP_ORIGIN: "https://comics-vert.vercel.app",
      /** Opens the first admin's invite. Set once by hand, and ignored as soon as an admin exists. */
      ADMIN_INVITE_TOKEN: preserve(),
    },
  });
  return project("comics", { resources: [api, data] });
});
