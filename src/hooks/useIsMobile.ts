import { useSyncExternalStore } from "react";

/** Phones in either direction: narrow screens, and touch screens too short to be a tablet. */
const PHONE = "(max-width: 767.98px), (pointer: coarse) and (max-height: 500px)";

const query = window.matchMedia(PHONE);

function subscribe(onChange: () => void) {
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => query.matches);
}
