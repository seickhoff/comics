import { formatDollars } from "../../comics/domain/comicFormat";
import type { Ranking } from "../../comics/domain/rankings";
import type { CollectionStatistics } from "../../comics/domain/statistics";
import { useAppContext } from "../../hooks/useAppContext";
import { EmptyScreen } from "../EmptyCollection";
import { ButtonRow, Group, LinkRow } from "../List";
import { ROUTE } from "../routes.constants";
import { Screen } from "../Screen";
import { Tile } from "../Tile";
import { useRankings } from "../useRankings";
import { useShowComics } from "../useShowComics";

const TOP_COUNT = 5;

export function SummaryScreen({ onAdd }: { onAdd: () => void }) {
  const { jsonData } = useAppContext();
  const { statistics, rankings } = useRankings();
  if (jsonData.length === 0) return <EmptyScreen title="Summary" onAdd={onAdd} />;

  return (
    <Screen title="Summary">
      <Totals comicCount={jsonData.length} statistics={statistics} />
      {rankings.map((ranking) => (
        <TopRanking key={ranking.id} ranking={ranking} />
      ))}
    </Screen>
  );
}

function Totals({ comicCount, statistics }: { comicCount: number; statistics: CollectionStatistics }) {
  return (
    <dl className="tiles">
      <Tile label="Comics" value={comicCount.toLocaleString()} />
      <Tile label="Titles" value={statistics.totalTitles.toLocaleString()} />
      <Tile label="Total value" value={formatDollars(statistics.totalValue)} />
      <Tile label="Average value" value={formatDollars(statistics.averageValue)} />
    </dl>
  );
}

function TopRanking({ ranking: { id, title, items } }: { ranking: Ranking }) {
  const showComics = useShowComics();
  return (
    <Group title={title}>
      {items.slice(0, TOP_COUNT).map(({ filters, ...face }, index) => (
        <ButtonRow key={index} {...face} onClick={() => showComics(filters)} />
      ))}
      {items.length > TOP_COUNT && (
        <LinkRow to={`${ROUTE.summary}/${id}`} label="See all" value={items.length} tone="accent" />
      )}
    </Group>
  );
}
