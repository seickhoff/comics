import { Alert, Badge, Button, Card, Container } from "react-bootstrap";
import { useMember } from "../account/adapters/memberContext";
import { useDeviceLink } from "../account/adapters/useDeviceLink";
import { useSignOut } from "../account/adapters/useSignOut";
import { LinkBox } from "../account/ui/LinkBox";
import { PeopleCard } from "../account/ui/PeopleCard";
import { useAction } from "../shared/adapters/useAction";

/** The desktop account page. Phones have their own screens. */
export function Account() {
  const member = useMember();
  const signOut = useSignOut();
  const { link, createLink, clearLink } = useDeviceLink();
  const { pending, error, run } = useAction();

  return (
    <Container className="mt-4">
      <h1 className="mb-3">Account</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="mb-4">
        <Card.Header>
          <strong>{member.name}</strong> {member.isAdmin && <Badge bg="secondary">Admin</Badge>}
        </Card.Header>
        <Card.Body>
          <p className="text-muted">{member.email}</p>
          <p className="small text-muted">
            If another device doesn't have your passkey, open a one-time link on it to add one.
          </p>
          {link && <LinkBox link={link} onClose={clearLink} />}
          <div className="d-flex gap-2">
            <Button variant="outline-secondary" disabled={pending} onClick={() => run(createLink)}>
              Add another device
            </Button>
            <Button variant="outline-secondary" disabled={pending} onClick={() => run(signOut)}>
              Sign out
            </Button>
          </div>
        </Card.Body>
      </Card>
      {member.isAdmin && <PeopleCard />}
    </Container>
  );
}
