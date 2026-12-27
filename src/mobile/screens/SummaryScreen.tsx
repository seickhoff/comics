import { formatDollars } from "../../comics/domain/comicFormat";
import type { RankedItem, Ranking } from "../../comics/domain/rankings";
import type { CollectionStatistics } from "../../comics/domain/statistics";
import { useAppContext } from "../../hooks/useAppContext";
import { EmptyScreen } from "../EmptyCollection";
import { faceOf } from "../faceOf";
import { ButtonRow, Group, LinkRow } from "../List";
import { ROUTE } from "../routes.constants";
import { Screen } from "../Screen";
import { Tile } from "../Tile";
import { useRankings } from "../useRankings";
import { useOpenRankedItem } from "../useOpenRankedItem";

const TOP_COUNT = 5;

export function SummaryScreen({ onAdd }: { onAdd: () => void }) {
  const { jsonData } = useAppContext();
  const { statistics, rankings } = useRankings();
  const { open, sheet } = useOpenRankedItem();
  if (jsonData.length === 0) return <EmptyScreen title="Summary" onAdd={onAdd} />;

  return (
    <>
      <Screen title="Summary">
        <Totals comicCount={jsonData.length} statistics={statistics} />
        {rankings.map((ranking) => (
          <TopRanking key={ranking.id} ranking={ranking} onOpen={open} />
        ))}
      </Screen>
      {sheet}
    </>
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

interface TopRankingProps {
  ranking: Ranking;
  onOpen: (item: RankedItem) => void;
}

function TopRanking({ ranking: { id, title, items }, onOpen }: TopRankingProps) {
  return (
    <Group title={title}>
      {items.slice(0, TOP_COUNT).map((item, index) => (
        <ButtonRow key={index} {...faceOf(item)} onClick={() => onOpen(item)} />
      ))}
      {items.length > TOP_COUNT && (
        <LinkRow to={`${ROUTE.summary}/${id}`} label="See all" value={items.length} tone="accent" />
      )}
    </Group>
  );
}
