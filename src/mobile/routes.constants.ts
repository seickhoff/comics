export const ROUTE = {
  comics: "/maintenance",
  summary: "/summary",
  heatmap: "/heatmap",
  more: "/more",
  import: "/import",
  export: "/export",
  preview: "/preview",
  overstreet: "/overstreet",
  settings: "/settings",
  help: "/help",
  account: "/account",
  people: "/people",
} as const;

export const BACK_TO_COMICS = { to: ROUTE.comics, label: "Comics" };
export const BACK_TO_MORE = { to: ROUTE.more, label: "More" };
export const BACK_TO_SUMMARY = { to: ROUTE.summary, label: "Summary" };
