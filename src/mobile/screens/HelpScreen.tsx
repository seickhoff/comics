import { Group, Row } from "../List";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";

const TOPICS: { title: string; items: { label: string; detail: string }[] }[] = [
  {
    title: "Your comics",
    items: [
      { label: "Edit a comic", detail: "Tap it in the list." },
      { label: "Delete a comic", detail: "Swipe it to the left, then tap Delete. Undo appears for a few seconds." },
      {
        label: "Add a run of issues",
        detail:
          "Tap Add, turn on “Add a run of issues”, and enter the first and last issue with the month and year of the first. The date moves on a month with each issue.",
      },
      {
        label: "Annuals and specials",
        detail: "Set Type to Annual, Special or TPB. The Overstreet report lists them after the series' main run.",
      },
      {
        label: "Tell versions apart",
        detail:
          "Under Version, set how a copy was sold, its printing and its cover price. If a row holds copies that differ, open it and tap “Split off one copy”.",
      },
      {
        label: "Change many at once",
        detail: "Tap Select, choose the comics, then Edit. Only the fields you fill in are changed.",
      },
    ],
  },
  {
    title: "Finding things",
    items: [
      { label: "Search", detail: "Type any words, in any order: “spider 12 marvel”." },
      { label: "Filter", detail: "The funnel filters by field. Tap a filter's chip to remove it." },
      { label: "Sort", detail: "Sort by several fields at once. The first one you tap comes first." },
      {
        label: "Explore",
        detail: "Tap a comic in Summary to open it. Tap anything else in Summary or Heatmap to see just those comics.",
      },
    ],
  },
  {
    title: "Saving",
    items: [
      { label: "Automatic", detail: "Every change saves to your account and shows up on your other devices." },
      { label: "Backups", detail: "Export makes a file you can keep. Import puts it back." },
      {
        label: "On your Home Screen",
        detail: "In Safari, tap Share, then Add to Home Screen, to use Comics like any other app.",
      },
    ],
  },
];

export function HelpScreen() {
  return (
    <Screen title="Help" back={BACK_TO_MORE}>
      {TOPICS.map(({ title, items }) => (
        <Group key={title} title={title}>
          {items.map((item) => (
            <Row key={item.label} {...item} />
          ))}
        </Group>
      ))}
    </Screen>
  );
}
