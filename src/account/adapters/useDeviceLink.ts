import { useState } from "react";
import { useServices } from "../../shared/adapters/services";
import { describeDeviceLink, type FreshLink } from "../domain/people";

/** A link that adds a passkey on another of the member's own devices. */
export function useDeviceLink() {
  const { passkeyLinks } = useServices();
  const [link, setLink] = useState<FreshLink>();
  return {
    link,
    createLink: async () => setLink(describeDeviceLink(await passkeyLinks.issueForOwnDevice())),
    clearLink: () => setLink(undefined),
  };
}
