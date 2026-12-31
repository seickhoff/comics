import { Badge, Card, Col, ListGroup } from "react-bootstrap";
import type { Tally } from "../comics/domain/statistics";
import { useAppContext } from "../hooks/useAppContext";

interface CreatorsCardProps {
  title: string;
  people: Tally[];
  onOpen: (name: string) => void;
}

/** People ranked by how many comics they worked on. */
export function CreatorsCard({ title, people, onOpen }: CreatorsCardProps) {
  const { settings } = useAppContext();
  return (
    <Col xs={12} lg={6}>
      <Card className="h-100">
        <Card.Header>
          <h5 className="mb-0">{title}</h5>
        </Card.Header>
        <Card.Body style={{ maxHeight: settings.summaryMaxListHeight, overflowY: "auto" }}>
          <ListGroup variant="flush">
            {people.map(({ name, count }, index) => (
              <ListGroup.Item
                key={name}
                className="d-flex justify-content-between align-items-center"
                style={{ cursor: "pointer" }}
                onClick={() => onOpen(name)}
              >
                <span>
                  <Badge bg="secondary" className="me-2">
                    {index + 1}
                  </Badge>
                  {name}
                </span>
                <Badge bg="light" text="dark" className="border">
                  {count} comics
                </Badge>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card.Body>
      </Card>
    </Col>
  );
}
