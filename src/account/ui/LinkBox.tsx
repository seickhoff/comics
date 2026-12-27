import { Alert, Button, Form, InputGroup } from "react-bootstrap";
import { useShareLink } from "../adapters/useShareLink";
import type { FreshLink } from "../domain/people";

/** A one-time link on desktop, ready to copy. */
export function LinkBox({ link, onClose }: { link: FreshLink; onClose: () => void }) {
  const shareLink = useShareLink();
  return (
    <Alert variant="light" className="border" dismissible onClose={onClose}>
      <strong>{link.title}</strong>
      <div className="small text-muted mb-2">{link.note} Copy it now; it won't be shown again.</div>
      <InputGroup size="sm">
        <Form.Control readOnly value={link.url} aria-label={link.title} onFocus={(event) => event.target.select()} />
        <Button variant="outline-secondary" onClick={() => shareLink(link)}>
          Copy
        </Button>
      </InputGroup>
    </Alert>
  );
}
