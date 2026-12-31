import { useState } from "react";
import { coverPath, isOwnPhoto } from "../comics/domain/cover";
import type { ComicBook } from "../interfaces/ComicBook";

/** Holds the space of a typical cover until the picture arrives. */
const TYPICAL_COVER = { width: 400, height: 610 };
const SOURCE = { name: "Grand Comics Database", url: "https://www.comics.org/issue/" };

/** The comic's cover, or nothing when it has none or the picture can't be loaded. */
export function ComicCover({ comic }: { comic: Partial<ComicBook> }) {
  if (!comic.coverId) return undefined;
  const label = `Cover of ${comic.title ?? ""} ${comic.issue ?? ""}`.trim();
  return <CoverPicture key={comic.coverId} coverId={comic.coverId} label={label} />;
}

function CoverPicture({ coverId, label }: { coverId: string; label: string }) {
  const [isMissing, setIsMissing] = useState(false);
  if (isMissing) return undefined;
  return (
    <figure className="comic-cover">
      <img
        className="comic-cover__image"
        src={coverPath(coverId)}
        alt={label}
        {...TYPICAL_COVER}
        onError={() => setIsMissing(true)}
      />
      <figcaption className="comic-cover__source">
        <CoverSource coverId={coverId} />
      </figcaption>
    </figure>
  );
}

function CoverSource({ coverId }: { coverId: string }) {
  if (isOwnPhoto(coverId)) return "Your photo";
  return (
    <>
      Cover from the{" "}
      <a href={`${SOURCE.url}${coverId}/`} target="_blank" rel="noreferrer">
        {SOURCE.name}
      </a>
    </>
  );
}
