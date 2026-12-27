import { useEffect } from "react";

/** Warns before closing or refreshing the page while something would be lost. */
export function useBeforeUnloadPrompt(wouldLoseWork: () => boolean) {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (wouldLoseWork()) e.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [wouldLoseWork]);
}
