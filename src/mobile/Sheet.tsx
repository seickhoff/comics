import { ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { onBarTap } from "./backToTop";
import { KEY } from "./keys.constants";

interface SheetProps {
  title: string;
  onClose: () => void;
  closeLabel?: string;
  /** The button at the top right, such as Save. */
  action?: { label: string; run: () => void; disabled?: boolean };
  /** Fills the screen, for forms. Otherwise it is as tall as its content. */
  full?: boolean;
  children: ReactNode;
}

/** A panel that slides up over the app, with its buttons at the top like an iPhone form. */
export function Sheet({ title, onClose, closeLabel = "Cancel", action, full, children }: SheetProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
    panel.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === KEY.escape && panel.current === topSheet()) close.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div className="ios sheet-layer">
      {/* A tap outside closes a short sheet; a form closes only by its own buttons, so nothing typed is lost. */}
      <div className="sheet-layer__shade" onClick={full ? undefined : onClose} />
      <div
        ref={panel}
        className="sheet"
        data-full={full || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="sheet__bar" onClick={onBarTap}>
          <button type="button" className="text-button" onClick={onClose}>
            {closeLabel}
          </button>
          <h2 id={titleId} className="sheet__title">
            {title}
          </h2>
          {action ? (
            <button
              type="button"
              className="text-button text-button--strong"
              onClick={action.run}
              disabled={action.disabled}
            >
              {action.label}
            </button>
          ) : (
            <span />
          )}
        </header>
        <div className="sheet__content">{children}</div>
      </div>
    </div>,
    document.body
  );
}

/** One sheet can open over another, and the Escape key is only for the top one. */
function topSheet(): Element | undefined {
  return [...document.querySelectorAll(".sheet")].pop();
}
