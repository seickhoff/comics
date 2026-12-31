import { useMemo, useState } from "react";
import { useServices } from "../../shared/adapters/services";
import { useAction } from "../../shared/adapters/useAction";
import { cutOut, startCoverPhoto, turned, withCornerAt, type StartedPhoto } from "../domain/coverPhoto";
import type { Point } from "../domain/quad";

/** Takes one photo from the camera to a finished cover: found, straightened, corrected by hand and saved. */
export function useCoverPhoto(onKeep: (coverId: string) => void) {
  const { darkroom, covers } = useServices();
  const { pending, error, run } = useAction();
  const { start, close, ...table } = useCuttingTable();

  const open = (photo: Blob) => run(async () => start(startCoverPhoto(await darkroom.open(photo))));
  const keep = () =>
    run(async () => {
      if (!table.cover) return;
      onKeep(await covers.keep(await darkroom.develop(table.cover)));
      close();
    });
  return { ...table, pending, error, open, keep, close };
}

/** The photo being worked on, and the cover it makes with the corners as they are now. */
function useCuttingTable() {
  const [started, setStarted] = useState<StartedPhoto>();
  const [isPlacing, setIsPlacing] = useState(false);
  const cover = useMemo(() => (started && !isPlacing ? cutOut(started) : undefined), [started, isPlacing]);
  return {
    ...{ started, isPlacing, cover },
    start: (photo: StartedPhoto) => {
      setStarted(photo);
      setIsPlacing(!photo.isSure);
    },
    close: () => setStarted(undefined),
    turn: () => setStarted((now) => now && turned(now)),
    placeCorner: (index: number, to: Point) => setStarted((now) => now && withCornerAt(now, { index, to })),
    startPlacing: () => setIsPlacing(true),
    finishPlacing: () => setIsPlacing(false),
  };
}

export type CoverPhotoDesk = ReturnType<typeof useCoverPhoto>;
