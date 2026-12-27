import { useToast } from "../../context/ToastContext";
import { useAction } from "../../shared/adapters/useAction";
import { useAppContext } from "../../hooks/useAppContext";
import { useCollectionExport } from "../../collection/adapters/useCollectionExport";
import { FormError } from "../../account/ui/FormError";
import { COMICS, describeCount } from "../../comics/domain/comicFormat";
import { ButtonRow, Group } from "../List";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";

export function ExportScreen() {
  const { jsonData, fileName, setFileName } = useAppContext();
  const { share, copy, addTimestamp } = useCollectionExport();
  const { addToast } = useToast();
  const { error, run } = useAction();
  const announceCopy = () => addToast({ body: "Copied", bg: "success" });

  return (
    <Screen title="Export" back={BACK_TO_MORE}>
      <Group title="File name">
        <input
          className="field-row__area"
          aria-label="File name"
          value={fileName}
          autoCapitalize="none"
          autoCorrect="off"
          onChange={(event) => setFileName(event.target.value)}
        />
        <ButtonRow label="Add date and time" tone="accent" onClick={addTimestamp} />
      </Group>
      <Group
        title={describeCount(jsonData.length, COMICS)}
        note="A backup you can import again, with your settings, sorting and filters."
      >
        <ButtonRow label="Share or save the file" tone="accent" onClick={() => run(share)} />
        <ButtonRow label="Copy as JSON" tone="accent" onClick={() => run(() => copy().then(announceCopy))} />
      </Group>
      <FormError message={error} />
    </Screen>
  );
}
