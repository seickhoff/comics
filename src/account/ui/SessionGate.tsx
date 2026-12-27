import type { ReactNode } from "react";
import { AppProvider } from "../../context/AppProvider";
import { MemberContext } from "../adapters/memberContext";
import { SESSION, useSession } from "../adapters/useSession";
import { SignIn } from "./SignIn";
import { WelcomePage } from "./WelcomePage";

const WELCOME = "Your comic book collection, on every device.";
/** Signing in again reopens the collection, and with it any edits waiting on this device. */
const WELCOME_BACK = "Please sign in again. Your unsaved edits are safe.";

/** Lets a signed-in member through with their collection loaded, and shows everyone else the way in. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { session, open, expire } = useSession();

  if (session.state === SESSION.opening) return <WelcomePage title="Opening your collection…" />;
  if (session.state === SESSION.signedOut) return <SignIn lede={WELCOME} onSignedIn={open} />;
  if (session.state === SESSION.expired) return <SignIn lede={WELCOME_BACK} onSignedIn={open} />;
  if (session.state === SESSION.failed) {
    return (
      <WelcomePage title="Can't open your collection" lede={session.message}>
        <button type="button" className="button" onClick={open}>
          Try again
        </button>
      </WelcomePage>
    );
  }
  return (
    <MemberContext.Provider value={session.member}>
      <AppProvider opened={session.collection} onSignedOut={expire}>
        {children}
      </AppProvider>
    </MemberContext.Provider>
  );
}
