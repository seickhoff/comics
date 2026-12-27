import {
  BracketsCurly,
  DownloadSimple,
  Export,
  GearSix,
  Newspaper,
  Question,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react";
import { useMember } from "../../account/adapters/memberContext";
import type { SaveState } from "../../collection/application/collectionSync";
import { useAppContext } from "../../hooks/useAppContext";
import { Group, LinkRow } from "../List";
import { ROUTE } from "../routes.constants";
import { Screen } from "../Screen";
import { ICON_SIZE } from "../sizes.constants";

const SAVE_NOTES: Record<SaveState, string> = {
  saved: "All changes are saved to your account.",
  saving: "Saving…",
  unsaved: "Not saved yet. Trying again…",
};

export function MoreScreen() {
  const { saveState } = useAppContext();
  const { name, email, isAdmin } = useMember();
  const size = ICON_SIZE.row;
  return (
    <Screen title="More">
      <Group>
        <LinkRow to={ROUTE.account} icon={<UserCircle size={size} />} label={name} detail={email} />
        {isAdmin && <LinkRow to={ROUTE.people} icon={<UsersThree size={size} />} label="People" />}
      </Group>
      <Group title="Collection" note={SAVE_NOTES[saveState]}>
        <LinkRow to={ROUTE.import} icon={<DownloadSimple size={size} />} label="Import" />
        <LinkRow to={ROUTE.export} icon={<Export size={size} />} label="Export" />
        <LinkRow to={ROUTE.preview} icon={<BracketsCurly size={size} />} label="Preview Data" />
      </Group>
      <Group title="Reports">
        <LinkRow to={ROUTE.overstreet} icon={<Newspaper size={size} />} label="Overstreet Report" />
      </Group>
      <Group title="App">
        <LinkRow to={ROUTE.settings} icon={<GearSix size={size} />} label="Settings" />
        <LinkRow to={ROUTE.help} icon={<Question size={size} />} label="Help" />
      </Group>
    </Screen>
  );
}
