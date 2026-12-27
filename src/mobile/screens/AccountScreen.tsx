import { useMember } from "../../account/adapters/memberContext";
import { useDeviceLink } from "../../account/adapters/useDeviceLink";
import { useSignOut } from "../../account/adapters/useSignOut";
import { FormError } from "../../account/ui/FormError";
import { useAction } from "../../shared/adapters/useAction";
import { LinkCard } from "../LinkCard";
import { ButtonRow, Group, Row } from "../List";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";

const DEVICES_NOTE =
  "Devices that share your iCloud Keychain already have your passkey. Others need a link to make their own.";

export function AccountScreen() {
  const member = useMember();
  const signOut = useSignOut();
  const { link, createLink, clearLink } = useDeviceLink();
  const { pending, error, run } = useAction();

  return (
    <Screen title="Account" back={BACK_TO_MORE}>
      <Group>
        <Row label={member.name} detail={member.email} value={member.isAdmin ? "Admin" : undefined} />
      </Group>
      {link ? (
        <LinkCard link={link} onClose={clearLink} />
      ) : (
        <Group note={DEVICES_NOTE}>
          <ButtonRow label="Add another device" tone="accent" disabled={pending} onClick={() => run(createLink)} />
        </Group>
      )}
      <FormError message={error} />
      <Group>
        <ButtonRow label="Sign out" tone="danger" disabled={pending} onClick={() => run(signOut)} />
      </Group>
    </Screen>
  );
}
