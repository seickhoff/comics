import { FAILURE, isFailure } from "../domain/serverFailure";
import { WAKE_UP_DELAYS_MS } from "./wakeUpDelays.constants";
import type { Timer } from "./ports";

/** Rides out the few seconds a sleeping server needs to wake up. */
export class WakeUpCall {
  readonly #timer: Timer;

  constructor(timer: Timer) {
    this.#timer = timer;
  }

  async place<T>(request: () => Promise<T>): Promise<T> {
    for (const delay of WAKE_UP_DELAYS_MS) {
      try {
        return await request();
      } catch (error) {
        if (!isFailure(error, FAILURE.unreachable)) throw error;
        await this.#pause(delay);
      }
    }
    return request();
  }

  #pause(milliseconds: number): Promise<void> {
    return new Promise((resolve) => this.#timer.after(milliseconds, resolve));
  }
}
