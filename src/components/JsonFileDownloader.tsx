import { useState } from "react";
import { useAppContext } from "../hooks/useAppContext";
import { useCollectionExport } from "../collection/adapters/useCollectionExport";
import { useToast } from "../context/ToastContext";
import { Button, Alert, Form, InputGroup } from "react-bootstrap";

export function JsonFileDownloader() {
  const { jsonData, fileName, setFileName } = useAppContext();
  const { copy, download, addTimestamp } = useCollectionExport();
  const { addToast } = useToast();
  const [copySuccess, setCopySuccess] = useState(false);

  if (!fileName) return null;

  const handleCopyToClipboard = async () => {
    try {
      await copy();
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
      addToast({ title: "Success", body: `Copied ${jsonData.length} comics to clipboard`, bg: "success" });
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      addToast({ title: "Error", body: "Failed to copy to clipboard", bg: "danger" });
    }
  };

  const handleDownload = () => {
    download();
    addToast({ title: "Success", body: `Downloaded ${jsonData.length} comics to ${fileName}`, bg: "success" });
  };

  return (
    <div>
      <Alert variant="light" className="mb-3 small border">
        Download your collection as a file or copy to clipboard. Includes all settings (filters, sorting, columns) to
        restore your workspace later.
      </Alert>
      <Form.Group className="mb-4">
        <Form.Label className="fw-bold">Filename</Form.Label>
        {/* Desktop: inline */}
        <InputGroup size="lg" className="d-none d-sm-flex">
          <Form.Control
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="Enter filename"
          />
          <Button variant="outline-secondary" onClick={addTimestamp} title="Add timestamp to filename">
            + Timestamp
          </Button>
        </InputGroup>
        {/* Mobile: stacked */}
        <div className="d-sm-none">
          <Form.Control
            size="lg"
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="Enter filename"
            className="mb-2"
            style={{ fontSize: "0.9em" }}
          />
          <Button variant="outline-secondary" size="lg" onClick={addTimestamp} className="w-100">
            + Timestamp
          </Button>
        </div>
      </Form.Group>
      <div className="d-flex justify-content-center gap-3">
        <Button variant="outline-secondary" size="lg" onClick={handleDownload} disabled={!jsonData}>
          Download
        </Button>
        <Button variant="outline-secondary" size="lg" onClick={handleCopyToClipboard} disabled={!jsonData}>
          {copySuccess ? "Copied!" : "Copy JSON"}
        </Button>
      </div>
    </div>
  );
}
