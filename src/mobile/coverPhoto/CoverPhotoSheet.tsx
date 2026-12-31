import { ArrowClockwise, Crop } from "@phosphor-icons/react";
import type { CoverPhotoDesk } from "../../covers/adapters/useCoverPhoto";
import type { StartedPhoto } from "../../covers/domain/coverPhoto";
import { Sheet } from "../Sheet";
import { CornerEditor } from "./CornerEditor";
import { PixelCanvas } from "./PixelCanvas";

const NOT_FOUND = "The cover's edges weren't clear. Drag each corner onto the comic's corner.";
const DRAG_HINT = "Drag each corner onto the comic's corner.";

interface CoverPhotoSheetProps {
  desk: CoverPhotoDesk;
  started: StartedPhoto;
}

/** Shows the straightened cover, or the photo while its corners are being placed. */
export function CoverPhotoSheet({ desk, started }: CoverPhotoSheetProps) {
  const action = desk.isPlacing
    ? { label: "Done", run: desk.finishPlacing }
    : { label: desk.pending ? "Saving…" : "Use", run: desk.keep, disabled: desk.pending };
  return (
    <Sheet full title={desk.isPlacing ? "Corners" : "Cover Photo"} onClose={desk.close} action={action}>
      {desk.error && (
        <p className="form-error" role="alert">
          {desk.error}
        </p>
      )}
      {desk.isPlacing && <p className="sheet__note">{started.isSure ? DRAG_HINT : NOT_FOUND}</p>}
      {desk.isPlacing && <CornerEditor coverPhoto={started} onPlace={desk.placeCorner} />}
      {desk.cover && <FinishedCover desk={desk} cover={desk.cover} />}
    </Sheet>
  );
}

function FinishedCover({ desk, cover }: { desk: CoverPhotoDesk; cover: NonNullable<CoverPhotoDesk["cover"]> }) {
  return (
    <>
      <div className="button-pair">
        <button type="button" className="button" data-kind="quiet" onClick={desk.turn} disabled={desk.pending}>
          <ArrowClockwise weight="bold" aria-hidden /> Rotate
        </button>
        <button type="button" className="button" data-kind="quiet" onClick={desk.startPlacing} disabled={desk.pending}>
          <Crop weight="bold" aria-hidden /> Fix Corners
        </button>
      </div>
      <PixelCanvas image={cover} label="The finished cover" />
    </>
  );
}
