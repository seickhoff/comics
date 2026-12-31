import { Button, Col, Form } from "react-bootstrap";
import {
  CREDIT_SECTION_KEYS,
  CREDIT_SECTIONS,
  hasCredit,
  nameCreators,
  namesIn,
  ROLE_LABELS,
  toggleRole,
  type Credit,
  type CreditSectionKey,
} from "../comics/domain/credits";
import { BATCH_MARKERS } from "../config/constants";
import { NamesSelect } from "./NamesSelect";

interface CreatorFieldsProps {
  credits: Credit[];
  suggestions: Record<CreditSectionKey, string[]>;
  onChange: (credits: Credit[]) => void;
  isBatchMode?: boolean;
}

/** Everyone credited on a comic, in the desktop form. */
export function CreatorFields({ credits, suggestions, onChange, isBatchMode }: CreatorFieldsProps) {
  return CREDIT_SECTION_KEYS.map((section) => {
    const { title } = CREDIT_SECTIONS[section];
    const clearLabel = `Clear All ${title}`;
    return (
      <Col lg={6} key={section}>
        <Form.Label>{title}</Form.Label>
        <NamesSelect
          names={namesIn(credits, section)}
          suggestions={suggestions[section]}
          onChange={(names) => onChange(nameCreators(credits, { section, names }))}
          leadingOption={isBatchMode ? { value: BATCH_MARKERS.CLEAR_FIELD, label: `⚠️ ${clearLabel}` } : undefined}
          placeholder={isBatchMode ? "No change (leave as is)" : `Select ${title.toLowerCase()}...`}
        />
        <RoleToggles section={section} credits={credits} onChange={onChange} />
        {isBatchMode && (
          <Form.Text className="text-muted">
            Empty = no change. Select "{clearLabel}" to remove all {title.toLowerCase()}.
          </Form.Text>
        )}
      </Col>
    );
  });
}

type RoleTogglesProps = Pick<CreatorFieldsProps, "credits" | "onChange"> & { section: CreditSectionKey };

/** Says what each person did, in the sections that tell roles apart. */
function RoleToggles({ section, credits, onChange }: RoleTogglesProps) {
  const { specific } = CREDIT_SECTIONS[section];
  if (specific.length === 0) return undefined;
  const people = namesIn(credits, section).filter((name) => name !== BATCH_MARKERS.CLEAR_FIELD);
  return people.map((name) => (
    <div key={name} role="group" aria-label={name} className="d-flex align-items-center gap-2 mt-2">
      <span className="me-auto">{name}</span>
      {specific.map((role) => {
        const isOn = hasCredit(credits, { name, role });
        return (
          <Button
            key={role}
            size="sm"
            variant={isOn ? "primary" : "outline-secondary"}
            aria-pressed={isOn}
            onClick={() => onChange(toggleRole(credits, { name, role }))}
          >
            {ROLE_LABELS[role]}
          </Button>
        );
      })}
    </div>
  ));
}
