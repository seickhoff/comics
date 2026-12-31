import { Camera, Images } from "@phosphor-icons/react";
import { useRef, type ChangeEvent, type ReactNode } from "react";
import { useCoverPhoto } from "../../covers/adapters/useCoverPhoto";
import { CoverPhotoSheet } from "./CoverPhotoSheet";

/** Asks the phone for its back camera instead of the photo library. */
const BACK_CAMERA = "environment";

/** Takes or picks a photo of the comic, then opens it to be cut out. */
export function CoverPhotoPicker({ onKeep }: { onKeep: (coverId: string) => void }) {
  const desk = useCoverPhoto(onKeep);
  return (
    <>
      <div className="button-pair">
        <PhotoButton capture={BACK_CAMERA} disabled={desk.pending} onPick={desk.open}>
          <Camera weight="bold" aria-hidden /> {desk.pending ? "Opening…" : "Take Photo"}
        </PhotoButton>
        <PhotoButton disabled={desk.pending} onPick={desk.open}>
          <Images weight="bold" aria-hidden /> Choose Photo
        </PhotoButton>
      </div>
      {desk.error && !desk.started && (
        <p className="form-error" role="alert">
          {desk.error}
        </p>
      )}
      {desk.started && <CoverPhotoSheet desk={desk} started={desk.started} />}
    </>
  );
}

interface PhotoButtonProps {
  capture?: typeof BACK_CAMERA;
  disabled: boolean;
  onPick: (photo: File) => void;
  children: ReactNode;
}

function PhotoButton({ capture, disabled, onPick, children }: PhotoButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  const pick = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const photo = target.files?.[0];
    // Cleared so that picking the same photo again still counts as a change.
    target.value = "";
    if (photo) onPick(photo);
  };
  return (
    <>
      <button
        type="button"
        className="button"
        data-kind="quiet"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {children}
      </button>
      <input ref={input} type="file" accept="image/*" capture={capture} hidden onChange={pick} />
    </>
  );
}
