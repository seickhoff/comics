import { useShareLink } from "../account/adapters/useShareLink";
import type { FreshLink } from "../account/domain/people";
import { ButtonRow, Group } from "./List";

/** A one-time link, ready to send. It can't be shown again later. */
export function LinkCard({ link, onClose }: { link: FreshLink; onClose: () => void }) {
  const shareLink = useShareLink();
  return (
    <Group title={link.title} note={`${link.note} Send it now; it won't be shown again.`}>
      <p className="link-text">{link.url}</p>
      <ButtonRow label="Send link" tone="accent" onClick={() => shareLink(link)} />
      <ButtonRow label="Done" onClick={onClose} />
    </Group>
  );
}
