import { useCallback, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { LINK_STATE, useLinkPreview } from "../adapters/useLinkPreview";
import type { Invitee } from "../domain/people";
import { useServices } from "../../shared/adapters/services";
import { useAction } from "../../shared/adapters/useAction";
import { FormError } from "./FormError";
import { MAX_NAME_LENGTH } from "./limits.constants";
import { WelcomePage } from "./WelcomePage";

/** Opened from an invite: makes the account and its first passkey. */
export function JoinPage() {
  const { entrance } = useServices();
  const { token = "" } = useParams();
  const link = useLinkPreview(
    token,
    useCallback((opened: string) => entrance.previewInvite(opened), [entrance])
  );

  if (link.state === LINK_STATE.checking) return <WelcomePage title="Opening your invite…" />;
  if (link.state === LINK_STATE.closed) return <WelcomePage title="This invite is closed" lede={link.message} />;
  const lede = link.preview.isAdmin ? "Set up your admin account." : "You're invited to keep your own collection.";
  return (
    <WelcomePage title="Welcome to Comics" lede={lede}>
      <JoinForm token={token} invitee={link.preview} />
    </WelcomePage>
  );
}

function JoinForm({ token, invitee }: { token: string; invitee: Invitee }) {
  const { entrance } = useServices();
  const { pending, error, run } = useAction();

  const join = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const joiner = { name: String(fields.get("name")), email: String(fields.get("email")) };
    void run(() => entrance.join({ token, joiner }));
  };

  return (
    <form className="stack" onSubmit={join}>
      <label className="field">
        <span className="field__label">Your name</span>
        <input
          className="field__input"
          name="name"
          defaultValue={invitee.name}
          autoComplete="name"
          maxLength={MAX_NAME_LENGTH}
          required
        />
      </label>
      <label className="field">
        <span className="field__label">Email</span>
        <input
          className="field__input"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={MAX_NAME_LENGTH}
          required
        />
      </label>
      <p className="welcome__note">
        Your email only labels your passkey. Face ID or Touch ID signs you in, so there is no password.
      </p>
      <FormError message={error} />
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Waiting for your passkey…" : "Create passkey and join"}
      </button>
    </form>
  );
}
