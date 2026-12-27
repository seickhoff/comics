import { useEffect, useState } from "react";
import { messageOf } from "../../shared/adapters/useAction";

export const LINK_STATE = { checking: "checking", open: "open", closed: "closed" } as const;

type LinkPreview<T> =
  | { state: typeof LINK_STATE.checking }
  | { state: typeof LINK_STATE.open; preview: T }
  | { state: typeof LINK_STATE.closed; message: string };

/** What a one-time link is for, or why it no longer works. */
export function useLinkPreview<T>(token: string, load: (token: string) => Promise<T>): LinkPreview<T> {
  const [link, setLink] = useState<LinkPreview<T>>({ state: LINK_STATE.checking });

  useEffect(() => {
    let isCurrent = true;
    const show = (next: LinkPreview<T>) => isCurrent && setLink(next);
    load(token).then(
      (preview) => show({ state: LINK_STATE.open, preview }),
      (error) => show({ state: LINK_STATE.closed, message: messageOf(error) })
    );
    return () => {
      isCurrent = false;
    };
  }, [token, load]);

  return link;
}
