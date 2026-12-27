/** Waits between tries, doubling each time. The server takes a few seconds to wake. */
export const WAKE_UP_DELAYS_MS = [500, 1000, 2000, 4000, 8000] as const;
