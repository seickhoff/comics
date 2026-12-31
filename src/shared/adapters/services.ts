import { createContext, useContext } from "react";
import type { Departure } from "../../account/application/departure";
import type { Entrance } from "../../account/application/entrance";
import type { LinkSharer, PasskeyLinkServer, PeopleServer, SessionServer } from "../../account/application/ports";
import type { CollectionOpening } from "../../collection/application/collectionOpening";
import type { CollectionSyncDependencies } from "../../collection/application/collectionSync";
import type { FileSharer } from "../../collection/application/exportPorts";
import type { CoverServer, Darkroom } from "../../covers/application/ports";
import type { Confirmation, PhoneLook } from "../application/ports";
import type { WakeUpCall } from "../application/wakeUpCall";

/** Everything the screens can ask for. `main.tsx` decides what stands behind it. */
export interface Services {
  readonly entrance: Entrance;
  readonly departure: Departure;
  readonly opening: CollectionOpening;
  readonly syncing: CollectionSyncDependencies;
  readonly sessions: SessionServer;
  readonly passkeyLinks: PasskeyLinkServer;
  readonly people: PeopleServer;
  readonly linkSharer: LinkSharer;
  readonly fileSharer: FileSharer;
  readonly confirmation: Confirmation;
  readonly wakeUpCall: WakeUpCall;
  readonly darkroom: Darkroom;
  readonly covers: CoverServer;
  readonly phoneLook: PhoneLook;
}

export const ServicesContext = createContext<Services | undefined>(undefined);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error("useServices must be used within a ServicesContext");
  return services;
}
