import { Books } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { ROUTE } from "./routes.constants";
import { Screen } from "./Screen";
import { ICON_SIZE } from "./sizes.constants";

interface EmptyScreenProps {
  title: string;
  back?: { to: string; label: string };
  onAdd: () => void;
}

/** What any screen about comics shows before there are some. */
export function EmptyScreen({ title, back, onAdd }: EmptyScreenProps) {
  return (
    <Screen title={title} back={back}>
      <div className="empty">
        <Books size={ICON_SIZE.empty} weight="duotone" aria-hidden="true" />
        <h2>No comics yet</h2>
        <p>Add your first comic, or import a collection you already have.</p>
        <button type="button" className="button" onClick={onAdd}>
          Add a comic
        </button>
        <Link to={ROUTE.import} className="button" data-kind="quiet">
          Import a collection
        </Link>
      </div>
    </Screen>
  );
}
