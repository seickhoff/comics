import { Navigate, useParams } from "react-router-dom";
import type { Ranking } from "../../comics/domain/rankings";
import { ButtonRow, Group } from "../List";
import { BACK_TO_SUMMARY, ROUTE } from "../routes.constants";
import { Screen } from "../Screen";
import { useRankings } from "../useRankings";
import { useShowComics } from "../useShowComics";
import { useShowMore } from "../useShowMore";

/** Everything in one of Summary's rankings. */
export function SummarySectionScreen() {
  const { section: id } = useParams();
  const ranking = useRankings().rankings.find((candidate) => candidate.id === id);
  return ranking ? <FullRanking ranking={ranking} /> : <Navigate to={ROUTE.summary} replace />;
}

function FullRanking({ ranking: { id, title, items } }: { ranking: Ranking }) {
  const showComics = useShowComics();
  const { shown, sentinel } = useShowMore({ items, viewKey: id });
  return (
    <Screen title={title} back={BACK_TO_SUMMARY}>
      <Group>
        {shown.map(({ filters, ...face }, index) => (
          <ButtonRow
            key={index}
            icon={<span className="rank">{index + 1}</span>}
            {...face}
            onClick={() => showComics(filters)}
          />
        ))}
      </Group>
      {sentinel}
    </Screen>
  );
}
