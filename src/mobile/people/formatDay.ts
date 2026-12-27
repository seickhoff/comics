const DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatDay(time: number): string {
  return DAY.format(time);
}
