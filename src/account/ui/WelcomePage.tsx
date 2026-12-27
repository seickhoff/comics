import type { ReactNode } from "react";
import { BookOpenText } from "@phosphor-icons/react";
import { usePhoneLook } from "../../shared/adapters/usePhoneLook";

const MARK_SIZE = 44;

interface WelcomePageProps {
  title: string;
  lede?: string;
  children?: ReactNode;
}

/** The full-screen page around signing in and joining, on phones and desktop alike. */
export function WelcomePage({ title, lede, children }: WelcomePageProps) {
  usePhoneLook();
  return (
    <main className="ios welcome">
      <span className="welcome__mark" aria-hidden="true">
        <BookOpenText size={MARK_SIZE} weight="fill" />
      </span>
      <h1 className="welcome__title">{title}</h1>
      {lede && <p className="welcome__lede">{lede}</p>}
      {children && <div className="card welcome__card">{children}</div>}
    </main>
  );
}
