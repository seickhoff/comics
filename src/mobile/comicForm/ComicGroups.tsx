import { CREDIT_SECTION_KEYS } from "../../comics/domain/credits";
import { isMonthNumber, MONTHS, monthText } from "../../comics/domain/months";
import { GradeCode, GradeDescription } from "../../interfaces/ComicBook";
import { ButtonRow, Group, SwitchRow } from "../List";
import { ChoiceRow, TextRow, type Choice, type InputHints } from "./FieldRows";
import { CreditsRow } from "./CreditsRow";
import type { ComicSheetForm } from "./useComicSheet";

const NAMES: InputHints = { autoCapitalize: "words" };
const WHOLE_NUMBER: InputHints = { inputMode: "numeric" };
const NOT_A_DIGIT = /\D/g;
const SPLIT_NOTE =
  "Copies that differ in condition or version need their own rows. Splitting also saves your changes here.";
const RUN_NOTE = "Issue numbers go up by one, and so do the months, starting from the date above.";

interface GroupProps {
  form: ComicSheetForm;
}

type TextField = "title" | "publisher" | "volume" | "issue" | "year" | "type";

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
      <ComicField form={form} field="type" label="Type" {...NAMES} placeholder={form.emptyHint ?? "Annual, TPB…"} />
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
      <MonthRow form={form} />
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
    <Group title="Condition & Value" note={form.split && SPLIT_NOTE}>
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
      {form.split && <ButtonRow label="Split off one copy" tone="accent" onClick={form.split} />}
    </Group>
  );
}

/** "Near Mint (9.8 - 9.0) - Almost perfect" reads "Near Mint". */
function gradeName(description: string): string {
  return description.split(" (")[0];
}

const GRADES: Choice[] = Object.entries(GradeDescription).map(([code, description]) => ({
  value: code,
  label: `${code} – ${gradeName(description)}`,
}));

function ConditionRow({ form }: GroupProps) {
  const noChange: Choice[] = form.isBatch ? [{ value: "", label: form.emptyHint ?? "" }] : [];
  return (
    <ChoiceRow
      label="Condition"
      value={form.comic.condition || (form.isBatch ? "" : GradeCode.NM)}
      choices={[...noChange, ...GRADES]}
      onChange={(condition) => form.handleChange("condition", condition)}
    />
  );
}

const MONTH_CHOICES: Choice[] = MONTHS.map((name, index) => ({ value: monthText(index + 1), label: name }));

function MonthRow({ form }: GroupProps) {
  const month = Number(form.comic.month);
  return (
    <ChoiceRow
      label="Month"
      value={isMonthNumber(month) ? monthText(month) : ""}
      choices={[{ value: "", label: form.emptyHint ?? "None" }, ...MONTH_CHOICES]}
      onChange={(chosen) => form.handleChange("month", chosen)}
    />
  );
}

const CREATORS_NOTE = "Pencils and Inks are optional. With neither, someone is credited simply as an artist.";

export function CreatorsGroup({ form }: GroupProps) {
  return (
    <Group title="Creators" note={CREATORS_NOTE}>
      {CREDIT_SECTION_KEYS.map((section) => (
        <CreditsRow
          key={section}
          section={section}
          credits={form.comic.creators ?? []}
          onChange={(creators) => form.handleChange("creators", creators)}
          suggestions={form.options.creatorOptions[section]}
          isBatch={form.isBatch}
        />
      ))}
    </Group>
  );
}
