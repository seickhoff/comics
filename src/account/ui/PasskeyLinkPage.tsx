import { useCallback } from "react";
import { useParams } from "react-router-dom";
import { LINK_STATE, useLinkPreview } from "../adapters/useLinkPreview";
import { useServices } from "../../shared/adapters/services";
import { useAction } from "../../shared/adapters/useAction";
import { FormError } from "./FormError";
import { WelcomePage } from "./WelcomePage";

/** Opened from a passkey link: sets up a passkey on this device for an account that already exists. */
export function PasskeyLinkPage() {
  const { entrance } = useServices();
  const { token = "" } = useParams();
  const { pending, error, run } = useAction();
  const link = useLinkPreview(
    token,
    useCallback((opened: string) => entrance.previewPasskeyLink(opened), [entrance])
  );

  if (link.state === LINK_STATE.checking) return <WelcomePage title="Opening your link…" />;
  if (link.state === LINK_STATE.closed) return <WelcomePage title="This link is closed" lede={link.message} />;

  return (
    <WelcomePage title={`Hi, ${link.preview.name}`} lede="Set up a passkey on this device.">
      <p className="welcome__note">
        {link.preview.replaces
          ? "Your old passkeys will stop working, and you will be signed out everywhere else."
          : "Your other devices stay signed in."}
      </p>
      <FormError message={error} />
      <button
        type="button"
        className="button"
        onClick={() => run(() => entrance.setUpPasskey(token))}
        disabled={pending}
      >
        {pending ? "Waiting for your passkey…" : "Create passkey"}
      </button>
    </WelcomePage>
  );
}
