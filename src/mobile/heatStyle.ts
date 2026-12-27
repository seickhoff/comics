import type { CSSProperties } from "react";
import { glowLightness, heatLightness, heatShade } from "../comics/domain/heatmap";
import type { AppSettings } from "../interfaces/Settings";
import { WHITE_TEXT_BELOW } from "./heatmap.constants";

/** Busy months stand out in either appearance: darker on the light theme, brighter on the dark one. */
export function heatStyle(intensity: number, settings: AppSettings): CSSProperties {
  const inLight = heatLightness(intensity, settings);
  const inDark = glowLightness(intensity, settings);
  return {
    backgroundColor: `light-dark(${heatShade(inLight, settings)}, ${heatShade(inDark, settings)})`,
    color: `light-dark(${textOn(inLight)}, ${textOn(inDark)})`,
  };
}

function textOn(lightness: number): string {
  return lightness < WHITE_TEXT_BELOW ? "var(--on-accent)" : "var(--on-heat)";
}
