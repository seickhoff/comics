import { SHARE_OUTCOME, type LinkSharer, type ShareOutcome } from "../account/application/ports";
import type { FileSharer, TextFile } from "../collection/application/exportPorts";

const SHARE_DISMISSED = "AbortError";
const TOUCH_SCREEN = "(pointer: coarse)";
const JSON_TYPE = "application/json";

/** The share sheet where there is one; copying or downloading elsewhere. */
export class BrowserSharing implements LinkSharer, FileSharer {
  async share(link: { title: string; url: string }): Promise<ShareOutcome> {
    if (hasShareSheet()) {
      await openShareSheet(link);
      return SHARE_OUTCOME.shared;
    }
    await this.copy(link.url);
    return SHARE_OUTCOME.copied;
  }

  async shareFile({ name, text }: TextFile): Promise<void> {
    const files = [new File([text], name, { type: JSON_TYPE })];
    if (navigator.canShare?.({ files })) await openShareSheet({ files });
    else this.download({ name, text });
  }

  copy(text: string): Promise<void> {
    return navigator.clipboard.writeText(text);
  }

  download({ name, text }: TextFile): void {
    const url = URL.createObjectURL(new Blob([text], { type: JSON_TYPE }));
    const link = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}

function hasShareSheet(): boolean {
  return "share" in navigator && window.matchMedia(TOUCH_SCREEN).matches;
}

/** Closing the share sheet without choosing anything is not a failure. */
async function openShareSheet(content: ShareData): Promise<void> {
  try {
    await navigator.share(content);
  } catch (error) {
    const wasDismissed = error instanceof Error && error.name === SHARE_DISMISSED;
    if (!wasDismissed) throw error;
  }
}
