import type { MouseEvent } from "react";

/** Further down than this many screens, going back is a jump: Safari can stop a long glide early. */
const GLIDE_SCREENS = 3;

/** What a bar holds that has its own use for a tap. */
const CONTROLS = "a, button, input, label, select";

export function backToTop(scroller: Element | undefined): void {
  if (!scroller) return;
  const isFar = scroller.scrollTop > scroller.clientHeight * GLIDE_SCREENS;
  scroller.scrollTo({ top: 0, behavior: isFar ? "auto" : "smooth" });
}

/** For a bar with its scrolling content right after it: a tap anywhere but on a control goes back to the top. */
export function onBarTap({ target, currentTarget }: MouseEvent<HTMLElement>): void {
  if (target instanceof Element && target.closest(CONTROLS)) return;
  backToTop(currentTarget.nextElementSibling ?? undefined);
}
