import { useToast } from "../../context/ToastContext";
import { useServices } from "../../shared/adapters/services";
import { SHARE_OUTCOME } from "../application/ports";
import type { FreshLink } from "../domain/people";

/** Sends a link by the share sheet, or says so when it was copied instead. */
export function useShareLink(): (link: FreshLink) => Promise<void> {
  const { linkSharer } = useServices();
  const { addToast } = useToast();
  return async (link) => {
    const outcome = await linkSharer.share(link);
    if (outcome === SHARE_OUTCOME.copied) addToast({ body: "Link copied", bg: "success" });
  };
}
