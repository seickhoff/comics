import type { Credit } from "../comics/domain/credits";

export interface ComicBook {
  uuid: string;
  title: string;
  publisher: string;
  volume: string;
  issue: string;
  month?: string;
  year: string;
  quantity: number;
  value: string;
  condition: string;
  type?: string;
  /** How this copy was sold: "Newsstand" or "Direct". */
  distribution?: string;
  /** "1st", "2nd" and so on, "Reprint" or "Diamond reprint". */
  printing?: string;
  /** What is printed on the cover: "0.35". */
  coverPrice?: string;
  /** Present whenever there is a cover price. */
  coverCurrency?: string;
  /** Everyone credited, with what they did. */
  creators?: Credit[];
  comments?: string;
  /** The cover it shows: a Grand Comics Database issue number, or "photo-" and an id for the person's own photo. */
  coverId?: string;
}

export enum GradeCode {
  MT = "MT",
  NM = "NM",
  VF = "VF",
  FN = "FN",
  VG = "VG",
  GD = "GD",
  FR = "FR",
  PR = "PR",
}

export const GradeDescription: Record<GradeCode, string> = {
  [GradeCode.MT]: "Mint (10.0 - 9.9) - Perfect condition, no flaws.",
  [GradeCode.NM]: "Near Mint (9.8 - 9.0) - Almost perfect, minimal wear.",
  [GradeCode.VF]: "Very Fine (8.5 - 7.5) - Slight wear, but still high quality.",
  [GradeCode.FN]: "Fine (7.0 - 5.5) - Noticeable wear but well-preserved.",
  [GradeCode.VG]: "Very Good (5.0 - 3.5) - Some creases, small tears, or other defects.",
  [GradeCode.GD]: "Good (3.0 - 1.8) - Significant wear, possibly detached cover or pages.",
  [GradeCode.FR]: "Fair (1.5 - 1.0) - Heavy damage, but still complete.",
  [GradeCode.PR]: "Poor (0.5) - Very damaged, missing pages, or severe defects.",
};

export type ColumnKey =
  | "title"
  | "publisher"
  | "volume"
  | "issue"
  | "month"
  | "year"
  | "quantity"
  | "value"
  | "condition"
  | "type"
  | "distribution"
  | "printing"
  | "coverPrice"
  | "coverCurrency"
  | "writer"
  | "artist"
  | "coverArtist"
  | "otherCredit"
  | "comments";

export type ColumnConfig = {
  label: string;
  key: ColumnKey;
  visible: boolean;
};
