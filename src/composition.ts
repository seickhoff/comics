import { Departure } from "./account/application/departure";
import { Entrance } from "./account/application/entrance";
import { CollectionOpening } from "./collection/application/collectionOpening";
import { BrowserDarkroom } from "./infrastructure/browserDarkroom";
import { BrowserPasskeys } from "./infrastructure/browserPasskeys";
import { BrowserSharing } from "./infrastructure/browserSharing";
import { BrowserWindow } from "./infrastructure/browserWindow";
import { httpInvites, httpPasskeyLinks, httpPeople, httpSessions } from "./infrastructure/httpAccounts";
import { HttpClient } from "./infrastructure/httpClient";
import { httpCollections } from "./infrastructure/httpCollections";
import { httpCovers } from "./infrastructure/httpCovers";
import { LocalDrafts } from "./infrastructure/localDrafts";
import { DocumentPhoneLook } from "./infrastructure/documentPhoneLook";
import type { Services } from "./shared/adapters/services";
import { WakeUpCall } from "./shared/application/wakeUpCall";

/** Builds the real services: the API over HTTP, and this browser. */
export function createServices(): Services {
  const http = new HttpClient();
  const appWindow = new BrowserWindow();
  const sharing = new BrowserSharing();
  const accounts = createAccountGateways(http);
  const wakeUpCall = new WakeUpCall(appWindow);
  const syncing = { server: httpCollections(http), drafts: new LocalDrafts(), timer: appWindow };
  return {
    entrance: new Entrance({ ...accounts, appWindow, wakeUpCall }),
    departure: new Departure({ ...accounts, ...syncing, appWindow, confirmation: appWindow }),
    opening: new CollectionOpening({ ...syncing, wakeUpCall }),
    syncing,
    ...accounts,
    linkSharer: sharing,
    fileSharer: sharing,
    confirmation: appWindow,
    wakeUpCall,
    darkroom: new BrowserDarkroom(),
    covers: httpCovers(http),
    phoneLook: new DocumentPhoneLook(),
  };
}

function createAccountGateways(http: HttpClient) {
  return {
    sessions: httpSessions(http),
    invites: httpInvites(http),
    passkeyLinks: httpPasskeyLinks(http),
    people: httpPeople(http),
    device: new BrowserPasskeys(),
  };
}
