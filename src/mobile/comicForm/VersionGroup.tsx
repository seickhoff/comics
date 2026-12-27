import { CURRENCIES, DEFAULT_CURRENCY, DISTRIBUTIONS, PRINTINGS } from "../../comics/domain/version";
import { BATCH_MARKERS } from "../../config/constants";
import { Group } from "../List";
import { ChoiceRow, TextRow, type Choice } from "./FieldRows";
import type { ComicSheetForm } from "./useComicSheet";

const NOTE = "For telling copies of the same issue apart. Leave blank what you don't know.";

interface VersionGroupProps {
  form: ComicSheetForm;
}

/** Which of an issue's versions this copy is. */
export function VersionGroup({ form }: VersionGroupProps) {
  return (
    <Group title="Version" note={NOTE}>
      <VersionChoice form={form} field="distribution" label="Sold as" known={DISTRIBUTIONS} />
      <VersionChoice form={form} field="printing" label="Printing" known={PRINTINGS} />
      <TextRow
        label="Cover price"
        value={form.comic.coverPrice ?? ""}
        onChange={(price) => form.handleChange("coverPrice", price)}
        inputMode="decimal"
        placeholder={form.emptyHint ?? "0.35"}
      />
      <CurrencyRow form={form} />
    </Group>
  );
}

interface VersionChoiceProps extends VersionGroupProps {
  field: "distribution" | "printing";
  label: string;
  known: readonly string[];
}

function VersionChoice({ form, field, label, known }: VersionChoiceProps) {
  const value = form.comic[field] ?? "";
  return (
    <ChoiceRow
      label={label}
      value={value}
      choices={[...blankChoices(form), ...choicesFor(known, value)]}
      onChange={(chosen) => form.handleChange(field, chosen)}
    />
  );
}

function CurrencyRow({ form }: VersionGroupProps) {
  const value = form.comic.coverCurrency || (form.isBatch ? "" : DEFAULT_CURRENCY);
  const noChange: Choice[] = form.isBatch ? [{ value: "", label: form.emptyHint ?? "" }] : [];
  return (
    <ChoiceRow
      label="Currency"
      value={value}
      choices={[...noChange, ...choicesFor(CURRENCIES, value)]}
      onChange={(currency) => form.handleChange("coverCurrency", currency)}
    />
  );
}

/** Many comics at once can be left alone or cleared; one comic is just blank. */
function blankChoices({ isBatch, emptyHint = "" }: ComicSheetForm): Choice[] {
  if (!isBatch) return [{ value: "", label: "Not set" }];
  return [
    { value: "", label: emptyHint },
    { value: BATCH_MARKERS.CLEAR_TEXT, label: "Clear" },
  ];
}

/** Keeps a value that came from elsewhere, such as an imported file, on offer. */
function choicesFor(known: readonly string[], value: string): Choice[] {
  const isUnknown = value.trim() && !known.includes(value);
  return [...known, ...(isUnknown ? [value] : [])].map((name) => ({ value: name, label: name }));
}
