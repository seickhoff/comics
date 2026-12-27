import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Form, InputGroup, ListGroup } from "react-bootstrap";
import { useMember } from "../adapters/memberContext";
import { usePeople } from "../adapters/usePeople";
import type { Invite, Invitee, Person } from "../domain/people";
import { MAX_NAME_LENGTH } from "./limits.constants";
import { LinkBox } from "./LinkBox";

/** Where an admin manages people on desktop. */
export function PeopleCard() {
  const me = useMember();
  const { people, freshLink, pending, error, ...actions } = usePeople();
  return (
    <Card className="mb-4">
      <Card.Header>
        <strong>People</strong>
      </Card.Header>
      <Card.Body>
        <p className="small text-muted">Each person has their own private collection.</p>
        {error && <Alert variant="danger">{error}</Alert>}
        {freshLink && <LinkBox link={freshLink} onClose={actions.clearLink} />}
        <InviteForm disabled={pending} onInvite={actions.invite} />
        <ListGroup>
          {people.members.map((person) => (
            <ListGroup.Item key={person.id} className="d-flex align-items-center gap-2 flex-wrap">
              <PersonName person={person} />
              {person.id !== me.id && <PersonActions person={person} {...actions} />}
            </ListGroup.Item>
          ))}
          {people.invites.map((invite) => (
            <InviteItem key={invite.id} invite={invite} onCancel={() => actions.cancelInvite(invite)} />
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
}

function InviteForm({ disabled, onInvite }: { disabled: boolean; onInvite: (invitee: Invitee) => void }) {
  const invite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    onInvite({ name: String(fields.get("name")), isAdmin: fields.has("isAdmin") });
    event.currentTarget.reset();
  };
  return (
    <Form onSubmit={invite} className="mb-3">
      <InputGroup>
        <Form.Control name="name" placeholder="Name" aria-label="Name" maxLength={MAX_NAME_LENGTH} required />
        <InputGroup.Text>
          <Form.Check name="isAdmin" id="invite-admin" label="Admin" className="mb-0" />
        </InputGroup.Text>
        <Button type="submit" variant="primary" disabled={disabled}>
          Create invite
        </Button>
      </InputGroup>
    </Form>
  );
}

function PersonName({ person }: { person: Person }) {
  return (
    <div className="me-auto">
      {person.name} {person.isAdmin && <Badge bg="secondary">Admin</Badge>}
      <div className="small text-muted">{person.email}</div>
    </div>
  );
}

interface PersonActionsProps extends Pick<ReturnType<typeof usePeople>, "replacePasskeys" | "changeRole" | "remove"> {
  person: Person;
}

function PersonActions({ person, replacePasskeys, changeRole, remove }: PersonActionsProps) {
  return (
    <>
      <Button size="sm" variant="outline-secondary" onClick={() => replacePasskeys(person)}>
        New passkey link
      </Button>
      <Button size="sm" variant="outline-secondary" onClick={() => changeRole({ ...person, isAdmin: !person.isAdmin })}>
        {person.isAdmin ? "Remove admin" : "Make admin"}
      </Button>
      <Button size="sm" variant="outline-danger" onClick={() => remove(person)}>
        Remove
      </Button>
    </>
  );
}

function InviteItem({ invite, onCancel }: { invite: Invite; onCancel: () => void }) {
  return (
    <ListGroup.Item className="d-flex align-items-center gap-2">
      <div className="me-auto">
        {invite.name || "First admin"}{" "}
        <Badge bg="light" text="dark" className="border">
          Invited
        </Badge>
      </div>
      <Button size="sm" variant="outline-secondary" onClick={onCancel}>
        Cancel invite
      </Button>
    </ListGroup.Item>
  );
}
