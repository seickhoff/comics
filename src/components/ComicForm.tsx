import { Form, Button, Row, Col } from "react-bootstrap";
import Select from "react-select/creatable";
import { ComicBook, GradeCode, GradeDescription } from "../interfaces/ComicBook";
import { ComicFormOptions, useComicForm } from "../comics/adapters/useComicForm";
import { BATCH_MARKERS } from "../config/constants";
import { VersionFields } from "./VersionFields";

interface ComicFormProps extends Omit<ComicFormOptions, "onSubmit"> {
  onSubmit: (comic: ComicBook, isLastInBulk?: boolean, appendComments?: boolean) => void;
  onCancel?: () => void;
  isBatchMode?: boolean;
}

export function ComicForm({
  mode,
  existingComics,
  initialComic,
  onSubmit,
  onSplit,
  onCancel,
  isBatchMode,
}: ComicFormProps) {
  const isEdit = mode === "edit";
  const {
    comic,
    handleChange,
    endingIssue,
    setEndingIssue,
    appendComments,
    setAppendComments,
    bulkAddCount,
    submit,
    split,
    options,
  } = useComicForm({
    mode,
    existingComics,
    initialComic,
    onSplit,
    onSubmit: ({ comic, isLastInRun, appendsComments }) => onSubmit(comic, isLastInRun, appendsComments),
  });
  const {
    titleOptions,
    publisherOptions,
    volumeOptions,
    issueOptions,
    valueOptions,
    monthOptions,
    yearOptions,
    typeOptions,
    writerOptions,
    artistOptions,
  } = options;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit();
  };

  return (
    <Form onSubmit={handleSubmit} className="p-3 border rounded shadow-sm mt-2">
      {bulkAddCount > 1 && (
        <div
          style={{
            marginBottom: 15,
            padding: 10,
            backgroundColor: "#d1ecf1",
            borderRadius: 5,
            border: "1px solid #bee5eb",
          }}
        >
          <strong>Bulk Add Mode:</strong> Will create {bulkAddCount} comics (Issues {comic.issue} - {endingIssue}),
          incrementing month/year automatically.
        </div>
      )}
      <Row className="g-3">
        {/* Title */}
        <Col lg={5}>
          <Form.Label>Title</Form.Label>
          <Form.Control
            list="title-options"
            value={comic.title || ""}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="Enter or select title"
          />
          <datalist id="title-options">
            {titleOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Publisher */}
        <Col xs={isEdit ? 12 : 9} lg={4}>
          <Form.Label>Publisher</Form.Label>
          <Form.Control
            list="publisher-options"
            value={comic.publisher || ""}
            onChange={(e) => handleChange("publisher", e.target.value)}
            placeholder="Enter or select publisher"
          />
          <datalist id="publisher-options">
            {publisherOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Volume */}
        <Col xs={3} lg={1}>
          <Form.Label>Volume</Form.Label>
          <Form.Control
            list="volume-options"
            value={comic.volume || ""}
            onChange={(e) => handleChange("volume", e.target.value)}
            placeholder="#"
          />
          <datalist id="volume-options">
            {volumeOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Month */}
        <Col xs={3} lg={1}>
          <Form.Label>Month</Form.Label>
          <Form.Control
            list="month-options"
            value={comic.month || ""}
            onChange={(e) => handleChange("month", e.target.value)}
            placeholder="MM"
          />
          <datalist id="month-options">
            {monthOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Year */}
        <Col xs={3} lg={1}>
          <Form.Label>Year</Form.Label>
          <Form.Control
            list="year-options"
            value={comic.year || ""}
            onChange={(e) => handleChange("year", e.target.value)}
            placeholder="YYYY"
          />
          <datalist id="year-options">
            {yearOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Issue */}
        <Col xs={3} lg={1}>
          <Form.Label>Issue</Form.Label>
          <Form.Control
            list="issue-options"
            value={comic.issue || ""}
            onChange={(e) => handleChange("issue", e.target.value)}
            placeholder="#"
          />
          <datalist id="issue-options">
            {issueOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Ending Issue - only show in add mode, always visible but disabled until requirements met */}
        {!isEdit && (
          <Col xs={3} lg={1}>
            <Form.Label>End Issue</Form.Label>
            <Form.Control
              value={endingIssue}
              onChange={(e) => setEndingIssue(e.target.value)}
              placeholder="#"
              disabled={!comic.issue || !comic.month || !comic.year}
              title={
                !comic.issue || !comic.month || !comic.year
                  ? "Fill Issue, Month, and Year first to enable bulk add"
                  : "Fill this to add multiple issues in sequence"
              }
            />
            <Form.Text className="text-muted" style={{ fontSize: "0.7rem" }}>
              Bulk add
            </Form.Text>
          </Col>
        )}

        {/* Type */}
        <Col xs={5} lg={isEdit ? 2 : 1}>
          <Form.Label>Type</Form.Label>
          <Form.Control
            list="type-options"
            value={comic.type || ""}
            onChange={(e) => handleChange("type", e.target.value)}
            placeholder={isBatchMode ? "Type" : "Annual"}
          />
          <datalist id="type-options">
            {typeOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Quantity */}
        <Col xs={3} lg={1}>
          <Form.Label>Quantity</Form.Label>
          <Form.Control
            type="number"
            min={isBatchMode ? undefined : 1}
            value={comic.quantity ?? ""}
            onChange={(e) => handleChange("quantity", e.target.value === "" ? "" : Number(e.target.value))}
            placeholder={isBatchMode ? "Qty" : "1"}
          />
        </Col>

        {/* Value */}
        <Col xs={4} lg={2}>
          <Form.Label>Value ($)</Form.Label>
          <Form.Control
            type="number"
            step="0.50"
            list="value-options"
            value={comic.value || ""}
            onChange={(e) => handleChange("value", e.target.value)}
            placeholder={isBatchMode ? "Value" : "0.00"}
          />
          <datalist id="value-options">
            {valueOptions.map((opt) => (
              <option key={opt} value={opt} />
            ))}
          </datalist>
        </Col>

        {/* Condition */}
        <Col lg={6}>
          <Form.Label>Condition</Form.Label>
          <Form.Select
            value={comic.condition || (isBatchMode ? "" : GradeCode.NM)}
            onChange={(e) => handleChange("condition", e.target.value)}
          >
            {isBatchMode && <option value="">-- No Change --</option>}
            {Object.entries(GradeDescription).map(([code, desc]) => (
              <option key={code} value={code}>
                {code} - {desc}
              </option>
            ))}
          </Form.Select>
        </Col>

        <VersionFields comic={comic} handleChange={handleChange} isBatchMode={isBatchMode} />

        {/* Writers */}
        <Col lg={6}>
          <Form.Label>Writers</Form.Label>
          <Select
            isMulti
            isClearable
            options={[
              ...(isBatchMode ? [{ value: BATCH_MARKERS.CLEAR_FIELD, label: "⚠️ Clear All Writers" }] : []),
              ...writerOptions.map((w) => ({ value: w, label: w })),
            ]}
            value={(comic.writer || []).map((w) => ({ value: w, label: w }))}
            onChange={(selected) => handleChange("writer", selected ? selected.map((s) => s.value) : [])}
            placeholder={isBatchMode ? "No change (leave as is)" : "Select writers..."}
          />
          {isBatchMode && (
            <Form.Text className="text-muted">
              Empty = no change. Select "Clear All Writers" to remove all writers.
            </Form.Text>
          )}
        </Col>

        {/* Artists */}
        <Col lg={6}>
          <Form.Label>Artists</Form.Label>
          <Select
            isMulti
            isClearable
            options={[
              ...(isBatchMode ? [{ value: BATCH_MARKERS.CLEAR_FIELD, label: "⚠️ Clear All Artists" }] : []),
              ...artistOptions.map((a) => ({ value: a, label: a })),
            ]}
            value={(comic.artist || []).map((a) => ({ value: a, label: a }))}
            onChange={(selected) => handleChange("artist", selected ? selected.map((s) => s.value) : [])}
            placeholder={isBatchMode ? "No change (leave as is)" : "Select artists..."}
          />
          {isBatchMode && (
            <Form.Text className="text-muted">
              Empty = no change. Select "Clear All Artists" to remove all artists.
            </Form.Text>
          )}
        </Col>

        {/* Comments */}
        <Col lg={12}>
          <Form.Label>Comments</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            value={comic.comments || ""}
            onChange={(e) => handleChange("comments", e.target.value)}
            placeholder={isBatchMode ? "No change (leave as is)" : "Add any comments here"}
          />
          {isBatchMode && (
            <>
              <Form.Check
                type="checkbox"
                label="Append to existing comments (instead of replacing)"
                checked={appendComments}
                onChange={(e) => setAppendComments(e.target.checked)}
                className="mt-2"
              />
              <Form.Text className="text-muted">
                Empty = no change. Type a space " " to clear comments on all selected comics.
                {appendComments && " Append mode adds your text after existing comments."}
              </Form.Text>
            </>
          )}
        </Col>
      </Row>

      <div className="mt-3 text-end">
        {split && (
          <Button
            variant="outline-secondary"
            className="me-2"
            onClick={split}
            title="Saves your changes and gives one copy its own row, for a different condition or version"
          >
            Split Off One Copy
          </Button>
        )}
        {isEdit && onCancel && (
          <Button variant="secondary" className="me-2" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant={isEdit ? "info" : "primary"}>
          {isEdit ? "Save Changes" : "Add to Collection"}
        </Button>
      </div>
    </Form>
  );
}
