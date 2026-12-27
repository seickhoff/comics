import { useLayoutEffect } from "react";
import { useServices } from "./services";

/** The iPhone theme for the whole page, for as long as a phone screen is showing. */
export function usePhoneLook(): void {
  const { phoneLook } = useServices();
  useLayoutEffect(() => phoneLook.wear(), [phoneLook]);
}
