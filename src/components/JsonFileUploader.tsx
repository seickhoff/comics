import { useState } from "react";
import { IMPORT, useCollectionImport } from "../collection/adapters/useCollectionImport";
import { useToast } from "../context/ToastContext";
import { Button, Alert, Spinner } from "react-bootstrap";

export function JsonFileUploader() {
  const { importFile, mayReplace, startNew } = useCollectionImport();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const outcome = importFile({ name: file.name, text: await file.text() });
      if (outcome.result === IMPORT.imported) {
        addToast({ title: "Success", body: `Loaded ${outcome.count} comics from ${file.name}`, bg: "success" });
      } else if (outcome.result === IMPORT.failed) {
        addToast({ title: "Error", body: outcome.message, bg: "danger" });
      }
    } finally {
      setLoading(false);
      // So that choosing the same file again still counts as a change
      input.value = "";
    }
  };

  return (
    <div>
      <Alert variant="light" className="mb-3 small border">
        Your collection saves to your account automatically. Load a file to replace it, for example to restore a backup.
        Files exported from this app also restore your settings; files with just comic data work too.
      </Alert>
      <div className="d-flex justify-content-center gap-2 mb-3">
        <Button variant="outline-secondary" size="lg" disabled={loading}>
          <label htmlFor="file-upload" className="w-100" style={{ cursor: "pointer", margin: 0 }}>
            {loading ? <Spinner animation="border" size="sm" /> : "Load"}
          </label>
        </Button>
        <input type="file" id="file-upload" accept=".json" onChange={handleFileChange} hidden disabled={loading} />

        <Button variant="outline-secondary" size="lg" onClick={() => mayReplace() && startNew()} disabled={loading}>
          New
        </Button>
      </div>
      {loading && (
        <Alert variant="light" className="mb-0 border">
          Loading collection...
        </Alert>
      )}
    </div>
  );
}
