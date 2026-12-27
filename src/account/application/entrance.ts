import type { WakeUpCall } from "../../shared/application/wakeUpCall";
import type { Invitee } from "../domain/people";
import type {
  AppWindow,
  InviteServer,
  Joining,
  PasskeyDevice,
  PasskeyLinkPreview,
  PasskeyLinkServer,
  SessionServer,
} from "./ports";

export interface EntranceDependencies {
  readonly sessions: SessionServer;
  readonly invites: InviteServer;
  readonly passkeyLinks: PasskeyLinkServer;
  readonly device: PasskeyDevice;
  readonly appWindow: AppWindow;
  readonly wakeUpCall: WakeUpCall;
}

/** The ways in: signing in, joining by invite, and setting up a passkey on another device. */
export class Entrance {
  readonly #deps: EntranceDependencies;

  constructor(dependencies: EntranceDependencies) {
    this.#deps = dependencies;
  }

  async signIn(): Promise<void> {
    const { device, sessions } = this.#deps;
    await sessions.signIn(await device.sign(await sessions.askToSignIn()));
  }

  previewInvite(token: string): Promise<Invitee> {
    return this.#deps.wakeUpCall.place(() => this.#deps.invites.preview(token));
  }

  async join(joining: Joining): Promise<void> {
    const { appWindow, device, invites } = this.#deps;
    await invites.join(joining, await device.create(await invites.askToJoin(joining)));
    appWindow.startOver();
  }

  previewPasskeyLink(token: string): Promise<PasskeyLinkPreview> {
    return this.#deps.wakeUpCall.place(() => this.#deps.passkeyLinks.preview(token));
  }

  async setUpPasskey(token: string): Promise<void> {
    const { appWindow, device, passkeyLinks } = this.#deps;
    await passkeyLinks.redeem(token, await device.create(await passkeyLinks.askToRedeem(token)));
    appWindow.startOver();
  }
}
