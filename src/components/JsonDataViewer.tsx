import { useState } from "react";
import { useAppContext } from "../hooks/useAppContext";
import { useCollectionExport } from "../collection/adapters/useCollectionExport";
import { Button, Collapse, Badge } from "react-bootstrap";

export function JsonDataViewer() {
  const { jsonData, fileName } = useAppContext();
  const { toJson } = useCollectionExport();
  const [isOpen, setIsOpen] = useState(false);

  if (!fileName) return null;

  const comicCount = jsonData.length;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <p className="text-muted mb-0 small">View the complete export format with all settings and comic data</p>
        </div>
        <Badge bg="" className="fs-6 border border-secondary text-secondary">
          {comicCount} comics
        </Badge>
      </div>
      <div className="d-flex justify-content-center mb-3">
        <Button variant="outline-secondary" size="lg" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? "Hide JSON" : "Show JSON"}
        </Button>
      </div>
      <Collapse in={isOpen}>
        <div>
          <pre
            style={{
              backgroundColor: "#f5f5f5",
              padding: "1.5rem",
              borderRadius: "0.5rem",
              maxHeight: "600px",
              overflow: "auto",
              fontSize: "0.875rem",
              border: "1px solid #dee2e6",
            }}
          >
            <code>{isOpen && toJson()}</code>
          </pre>
        </div>
      </Collapse>
    </div>
  );
}
