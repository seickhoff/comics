import { useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FormError } from "../../account/ui/FormError";
import { IMPORT, useCollectionImport, type ImportedFile } from "../../collection/adapters/useCollectionImport";
import { COMICS, describeCount } from "../../comics/domain/comicFormat";
import { useToast } from "../../context/ToastContext";
import { useAppContext } from "../../hooks/useAppContext";
import { ButtonRow, Group } from "../List";
import { BACK_TO_MORE, ROUTE } from "../routes.constants";
import { Screen } from "../Screen";

const PASTE_ROWS = 5;

export function ImportScreen() {
  const { jsonData, settings } = useAppContext();
  const { mayReplace, startNew } = useCollectionImport();
  const navigate = useNavigate();
  const { error, load } = useImporting();

  const startOver = () => {
    if (!mayReplace()) return;
    startNew();
    navigate(ROUTE.more);
  };

  return (
    <Screen title="Import" back={BACK_TO_MORE}>
      <Group title="From a file" note="Importing replaces the collection you have now.">
        <FilePicker onPick={load} />
      </Group>
      <PasteForm onSubmit={(text) => load({ name: settings.defaultFilename, text })} />
      <FormError message={error} />
      {jsonData.length > 0 && (
        <Group title="Start over">
          <ButtonRow label="Start a new, empty collection" tone="danger" onClick={startOver} />
        </Group>
      )}
    </Screen>
  );
}

function useImporting() {
  const { importFile } = useCollectionImport();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState<string>();

  const load = (file: ImportedFile) => {
    const outcome = importFile(file);
    setError(outcome.result === IMPORT.failed ? outcome.message : undefined);
    if (outcome.result !== IMPORT.imported) return;
    addToast({ body: `Imported ${describeCount(outcome.count, COMICS)}`, bg: "success" });
    navigate(ROUTE.comics);
  };
  return { error, load };
}

function FilePicker({ onPick }: { onPick: (file: ImportedFile) => void }) {
  const onChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (file) onPick({ name: file.name, text: await file.text() });
    // So that choosing the same file again still counts as a change.
    input.value = "";
  };
  return (
    <label className="row-item row-item--button">
      Choose a JSON file
      <input type="file" accept=".json,application/json" className="visually-hidden" onChange={onChange} />
    </label>
  );
}

function PasteForm({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [pasted, setPasted] = useState("");
  return (
    <>
      <Group title="From the clipboard">
        <textarea
          className="field-row__area field-row__area--code"
          rows={PASTE_ROWS}
          value={pasted}
          aria-label="Collection JSON"
          placeholder="Paste your collection's JSON here"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => setPasted(event.target.value)}
        />
      </Group>
      <button type="button" className="button button--wide" disabled={!pasted.trim()} onClick={() => onSubmit(pasted)}>
        Import pasted JSON
      </button>
    </>
  );
}
