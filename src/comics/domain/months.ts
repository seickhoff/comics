export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const MONTH_DIGITS = 2;

/** Months are kept as text: "03" for March. */
export function monthText(monthNumber: number): string {
  return String(monthNumber).padStart(MONTH_DIGITS, "0");
}

export function isMonthNumber(month: number): boolean {
  return month >= 1 && month <= MONTHS.length;
}
