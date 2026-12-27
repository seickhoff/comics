import { ReactNode } from "react";
import { CaretLeft } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { onBarTap } from "./backToTop";
import { ICON_SIZE } from "./sizes.constants";

interface ScreenProps {
  title: string;
  /** Where the back button goes. Screens on the tab bar have none. */
  back?: { to: string; label: string };
  actions?: ReactNode;
  /** Stays put above the scrolling content. */
  pinned?: ReactNode;
  children: ReactNode;
}

/** A header and the content that scrolls under it, between the status bar and the tab bar. */
export function Screen({ title, back, actions, pinned, children }: ScreenProps) {
  return (
    <>
      <header className="screen-bar" data-pinned={pinned ? true : undefined} onClick={onBarTap}>
        {back && (
          <Link to={back.to} className="screen-bar__back">
            <CaretLeft size={ICON_SIZE.button} weight="bold" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <div className="screen-bar__row">
          <h1 className="screen-bar__title">{title}</h1>
          {actions && <div className="screen-bar__actions">{actions}</div>}
        </div>
        {pinned}
      </header>
      <main className="screen-content">{children}</main>
    </>
  );
}
