import { useMemo } from "react";
import { useCollectionExport } from "../../collection/adapters/useCollectionExport";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";

/** Enough to check the format; drawing megabytes of text would freeze a phone. */
const MAX_LENGTH = 100_000;

export function PreviewScreen() {
  const { toJson } = useCollectionExport();
  // The export carries the current time, so it is made once per visit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const json = useMemo(toJson, []);
  const isCut = json.length > MAX_LENGTH;
  return (
    <Screen title="Preview Data" back={BACK_TO_MORE}>
      <pre className="card json">{isCut ? json.slice(0, MAX_LENGTH) : json}</pre>
      {isCut && <p className="group__note">Only the start is shown. Export the file to see all of it.</p>}
    </Screen>
  );
}
