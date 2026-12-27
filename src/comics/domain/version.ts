import type { ComicBook } from "../../interfaces/ComicBook";

/** How a copy was sold. The market it was sold in shows in its cover price's currency. */
export const DISTRIBUTIONS = ["Newsstand", "Direct", "Whitman", "Other"] as const;

/** "Reprint" is for a later printing whose number is unknown. */
export const REPRINT = "Reprint";
export const PRINTINGS = [...["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"], REPRINT] as const;

const FIRST_PRINTING = PRINTINGS[0];

export const DEFAULT_CURRENCY = "USD";

interface CurrencyStyle {
  readonly whole: string;
  readonly part: string;
  /** Tells dollars apart. */
  readonly suffix: string;
}

const CURRENCY_STYLES: Readonly<Record<string, CurrencyStyle>> = {
  USD: { whole: "$", part: "¢", suffix: "" },
  CAD: { whole: "$", part: "¢", suffix: " CAD" },
  GBP: { whole: "£", part: "p", suffix: "" },
  AUD: { whole: "$", part: "¢", suffix: " AUD" },
};
export const CURRENCIES = Object.keys(CURRENCY_STYLES);

const PARTS_PER_WHOLE = 100;
const PRICE_DECIMALS = 2;

export type CoverPrice = Pick<ComicBook, "coverPrice" | "coverCurrency">;
export type Version = CoverPrice & Pick<ComicBook, "distribution" | "printing">;

/** "35¢", "$1.95 CAD" or "10p". A price that isn't a number, such as "9d", is shown as written. */
export function coverPriceLabel({ coverPrice = "", coverCurrency = DEFAULT_CURRENCY }: CoverPrice): string {
  const amount = Number(coverPrice);
  const style = CURRENCY_STYLES[coverCurrency];
  if (!amount || !style) return coverPrice;
  const price =
    amount < 1
      ? `${Math.round(amount * PARTS_PER_WHOLE)}${style.part}`
      : `${style.whole}${amount.toFixed(PRICE_DECIMALS)}`;
  return price + style.suffix;
}

/** What sets a copy apart from others of the same issue: "Newsstand · 35¢ · 2nd printing". */
export function versionLabel(version: Version): string {
  return describeVersion(version, { separator: " · ", printing: "printing" });
}

/** The same for a narrow report: "Newsstand 35¢ 2nd ptg". */
export function shortVersionLabel(version: Version): string {
  return describeVersion(version, { separator: " ", printing: "ptg" });
}

/** A reprint, or a copy noted for its cover price. */
export function isVariant({ printing, coverPrice }: Version): boolean {
  const isReprint = !!printing && printing !== FIRST_PRINTING;
  return isReprint || !!coverPrice;
}

interface Wording {
  readonly separator: string;
  readonly printing: string;
}

function describeVersion(version: Version, wording: Wording): string {
  const { distribution, printing } = version;
  const isNumbered = printing && printing !== REPRINT;
  const parts = [distribution, coverPriceLabel(version), isNumbered ? `${printing} ${wording.printing}` : printing];
  return parts.filter(Boolean).join(wording.separator);
}
