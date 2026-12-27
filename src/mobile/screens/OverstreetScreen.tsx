import { Printer } from "@phosphor-icons/react";
import OverstreetReport from "../../components/OverstreetReport";
import { useAppContext } from "../../hooks/useAppContext";
import { EmptyScreen } from "../EmptyCollection";
import { BACK_TO_COMICS } from "../routes.constants";
import { Screen } from "../Screen";
import { ICON_SIZE } from "../sizes.constants";

export function OverstreetScreen({ onAdd }: { onAdd: () => void }) {
  const { jsonData, settings } = useAppContext();
  if (jsonData.length === 0) return <EmptyScreen title="Overstreet" back={BACK_TO_COMICS} onAdd={onAdd} />;

  const printButton = (
    <button type="button" className="icon-tile" aria-label="Print or save as PDF" onClick={() => window.print()}>
      <Printer size={ICON_SIZE.button} weight="bold" />
    </button>
  );
  return (
    <Screen title="Overstreet" back={BACK_TO_COMICS} actions={printButton}>
      <div className="paper">
        <OverstreetReport comics={jsonData} settings={settings} />
      </div>
    </Screen>
  );
}
