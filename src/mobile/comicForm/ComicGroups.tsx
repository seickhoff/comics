import { GradeCode, GradeDescription } from "../../interfaces/ComicBook";
import { Group, SwitchRow } from "../List";
import { TextRow, type InputHints } from "./FieldRows";
import { NamesRow } from "./NamesRow";
import type { ComicSheetForm } from "./useComicSheet";

const NAMES: InputHints = { autoCapitalize: "words" };
const WHOLE_NUMBER: InputHints = { inputMode: "numeric" };
const NOT_A_DIGIT = /\D/g;
const RUN_NOTE = "Issue numbers go up by one, and so do the months, starting from the date above.";

interface GroupProps {
  form: ComicSheetForm;
}

type TextField = "title" | "publisher" | "volume" | "issue" | "month" | "year" | "type";

interface ComicFieldProps extends GroupProps, InputHints {
  field: TextField;
  label: string;
}

function ComicField({ form, field, label, ...hints }: ComicFieldProps) {
  return (
    <TextRow
      label={label}
      value={form.comic[field] ?? ""}
      onChange={(value) => form.handleChange(field, value)}
      suggestions={form.options[`${field}Options`]}
      placeholder={form.emptyHint}
      {...hints}
    />
  );
}

export function ComicGroup({ form }: GroupProps) {
  return (
    <Group title="Comic">
      <ComicField form={form} field="title" label="Title" {...NAMES} />
      <ComicField form={form} field="publisher" label="Publisher" {...NAMES} />
      <ComicField form={form} field="type" label="Type" {...NAMES} />
    </Group>
  );
}

export function IssueGroup({ form }: GroupProps) {
  return (
    <Group title="Issue & Date" note={form.isRun ? RUN_NOTE : undefined}>
      <ComicField form={form} field="volume" label="Volume" />
      <ComicField form={form} field="issue" label={form.isRun ? "First issue" : "Issue"} />
      {form.isRun && (
        <TextRow label="Last issue" value={form.endingIssue} onChange={form.setEndingIssue} inputMode="decimal" />
      )}
      <ComicField form={form} field="month" label="Month" {...WHOLE_NUMBER} placeholder={form.emptyHint ?? "MM"} />
      <ComicField form={form} field="year" label="Year" {...WHOLE_NUMBER} placeholder={form.emptyHint ?? "YYYY"} />
      {form.isAdding && <SwitchRow label="Add a run of issues" checked={form.isRun} onChange={form.toggleRun} />}
    </Group>
  );
}

export function ValueGroup({ form }: GroupProps) {
  const changeQuantity = (text: string) => {
    const digits = text.replace(NOT_A_DIGIT, "");
    form.handleChange("quantity", digits && Number(digits));
  };
  return (
    <Group title="Condition & Value">
      <ConditionRow form={form} />
      <TextRow
        label="Value ($)"
        value={form.comic.value ?? ""}
        onChange={(value) => form.handleChange("value", value)}
        inputMode="decimal"
        placeholder={form.emptyHint ?? "0.00"}
      />
      <TextRow
        label="Quantity"
        value={String(form.comic.quantity ?? "")}
        onChange={changeQuantity}
        {...WHOLE_NUMBER}
        placeholder={form.emptyHint ?? "1"}
      />
    </Group>
  );
}

/** "Near Mint (9.8 - 9.0) - Almost perfect" reads "Near Mint". */
function gradeName(description: string): string {
  return description.split(" (")[0];
}

function ConditionRow({ form }: GroupProps) {
  return (
    <label className="field-row">
      <span className="field-row__label">Condition</span>
      <select
        className="field-row__input"
        value={form.comic.condition || (form.isBatch ? "" : GradeCode.NM)}
        onChange={(event) => form.handleChange("condition", event.target.value)}
      >
        {form.isBatch && <option value="">{form.emptyHint}</option>}
        {Object.entries(GradeDescription).map(([code, description]) => (
          <option key={code} value={code}>
            {code} – {gradeName(description)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CreatorsGroup({ form }: GroupProps) {
  return (
    <Group title="Creators">
      <NamesRow
        label="Writers"
        names={form.comic.writer ?? []}
        onChange={(names) => form.handleChange("writer", names)}
        suggestions={form.options.writerOptions}
        isBatch={form.isBatch}
      />
      <NamesRow
        label="Artists"
        names={form.comic.artist ?? []}
        onChange={(names) => form.handleChange("artist", names)}
        suggestions={form.options.artistOptions}
        isBatch={form.isBatch}
      />
    </Group>
  );
}
