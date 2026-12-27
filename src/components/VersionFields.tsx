import { Col, Form } from "react-bootstrap";
import { useComicForm } from "../comics/adapters/useComicForm";
import { CURRENCIES, DEFAULT_CURRENCY, DISTRIBUTIONS, PRINTINGS } from "../comics/domain/version";
import { BATCH_MARKERS } from "../config/constants";

interface VersionFieldsProps extends Pick<ReturnType<typeof useComicForm>, "comic" | "handleChange"> {
  isBatchMode?: boolean;
}

/** Which of an issue's versions a copy is, in the desktop form. */
export function VersionFields({ comic, handleChange, isBatchMode }: VersionFieldsProps) {
  const currency = comic.coverCurrency || (isBatchMode ? "" : DEFAULT_CURRENCY);
  return (
    <>
      <Col xs={6} lg={3}>
        <Choice
          label="Sold As"
          value={comic.distribution ?? ""}
          known={DISTRIBUTIONS}
          onChange={(value) => handleChange("distribution", value)}
        >
          <BlankOptions isBatchMode={isBatchMode} />
        </Choice>
      </Col>
      <Col xs={6} lg={3}>
        <Choice
          label="Printing"
          value={comic.printing ?? ""}
          known={PRINTINGS}
          onChange={(value) => handleChange("printing", value)}
        >
          <BlankOptions isBatchMode={isBatchMode} />
        </Choice>
      </Col>
      <Col xs={6} lg={3}>
        <Form.Group controlId="cover-price">
          <Form.Label className="text-nowrap">Cover Price</Form.Label>
          <Form.Control
            inputMode="decimal"
            value={comic.coverPrice ?? ""}
            onChange={(event) => handleChange("coverPrice", event.target.value)}
            placeholder="0.35"
          />
        </Form.Group>
      </Col>
      <Col xs={6} lg={3}>
        <Choice
          label="Currency"
          value={currency}
          known={CURRENCIES}
          onChange={(value) => handleChange("coverCurrency", value)}
        >
          {isBatchMode && <option value="">-- No Change --</option>}
        </Choice>
      </Col>
    </>
  );
}

interface ChoiceProps {
  label: string;
  value: string;
  known: readonly string[];
  onChange: (value: string) => void;
  /** Options that come before the known ones. */
  children: React.ReactNode;
}

function Choice({ label, value, known, onChange, children }: ChoiceProps) {
  const isUnknown = value.trim() && !known.includes(value);
  return (
    <Form.Group controlId={`version-${label}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
        {[...known, ...(isUnknown ? [value] : [])].map((name) => (
          <option key={name}>{name}</option>
        ))}
      </Form.Select>
    </Form.Group>
  );
}

function BlankOptions({ isBatchMode }: { isBatchMode?: boolean }) {
  if (!isBatchMode) return <option value="">Not set</option>;
  return (
    <>
      <option value="">-- No Change --</option>
      <option value={BATCH_MARKERS.CLEAR_TEXT}>Clear</option>
    </>
  );
}
