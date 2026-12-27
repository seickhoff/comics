import { useState } from "react";
import { useAppContext } from "../hooks/useAppContext";
import { IMPORT, useCollectionImport } from "../collection/adapters/useCollectionImport";
import { useToast } from "../context/ToastContext";
import { Button, Alert, Form } from "react-bootstrap";

export function JsonClipboardImporter() {
  const { settings } = useAppContext();
  const { importFile } = useCollectionImport();
  const { addToast } = useToast();
  const [pastedJson, setPastedJson] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleImport = () => {
    setError(null);
    const outcome = importFile({ name: settings.defaultFilename, text: pastedJson });
    if (outcome.result === IMPORT.imported) {
      setPastedJson("");
      addToast({ title: "Success", body: `Imported ${outcome.count} comics successfully!`, bg: "success" });
    } else if (outcome.result === IMPORT.failed) {
      setError(outcome.message);
    }
  };

  return (
    <div>
      <Alert variant="light" className="mb-3 small border">
        Paste JSON data from your clipboard and click Import to load it as a collection. The filename will be reset to
        the default value.
      </Alert>
      <Form.Group className="mb-3">
        <Form.Control
          as="textarea"
          rows={3}
          value={pastedJson}
          onChange={(e) => setPastedJson(e.target.value)}
          placeholder="Paste your JSON collection data here..."
        />
      </Form.Group>
      {error && (
        <Alert variant="light" className="border text-danger">
          {error}
        </Alert>
      )}
      <div className="d-flex justify-content-center">
        <Button variant="outline-secondary" size="lg" onClick={handleImport} disabled={!pastedJson.trim()}>
          Import JSON
        </Button>
      </div>
    </div>
  );
}
