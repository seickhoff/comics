import { useServices } from "../../shared/adapters/services";
import { useAction } from "../../shared/adapters/useAction";
import { FormError } from "./FormError";
import { WelcomePage } from "./WelcomePage";

interface SignInProps {
  lede: string;
  onSignedIn: () => void;
}

export function SignIn({ lede, onSignedIn }: SignInProps) {
  const { entrance } = useServices();
  const { pending, error, run } = useAction();
  const signIn = () => run(() => entrance.signIn().then(onSignedIn));

  return (
    <WelcomePage title="Comics" lede={lede}>
      <p className="welcome__note">Your passkey signs you in with Face ID or Touch ID. There is no password.</p>
      <FormError message={error} />
      <button type="button" className="button" onClick={signIn} disabled={pending}>
        {pending ? "Waiting for your passkey…" : "Sign in"}
      </button>
    </WelcomePage>
  );
}
