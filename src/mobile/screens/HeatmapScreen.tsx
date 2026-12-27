import { Fragment } from "react";
import { COMICS, describeCount } from "../../comics/domain/comicFormat";
import { exactFilters } from "../../comics/domain/filters";
import {
  calculateHeatmapData,
  getBusiestMonth,
  getBusiestYear,
  getMaxCount,
  heatColor,
  yearsCovered,
  type HeatmapData,
} from "../../comics/domain/heatmap";
import { MONTHS, monthText } from "../../comics/domain/months";
import { useAppContext } from "../../hooks/useAppContext";
import { EmptyScreen } from "../EmptyCollection";
import { HEATMAP_LEGEND, WHITE_TEXT_FROM } from "../heatmap.constants";
import { Screen } from "../Screen";
import { Tile } from "../Tile";
import { useShowComics } from "../useShowComics";

export function HeatmapScreen({ onAdd }: { onAdd: () => void }) {
  const { jsonData } = useAppContext();
  if (jsonData.length === 0) return <EmptyScreen title="Heatmap" onAdd={onAdd} />;

  const heatmap = calculateHeatmapData(jsonData);
  if (heatmap.size === 0) return <UndatedScreen />;
  return (
    <Screen title="Heatmap" pinned={<MonthHeader />}>
      <div className="card heatmap heatmap__grid">
        {yearsCovered(heatmap).map((year) => (
          <YearRow key={year} year={year} heatmap={heatmap} />
        ))}
      </div>
      <Legend />
      <BusiestTiles heatmap={heatmap} />
    </Screen>
  );
}

function UndatedScreen() {
  return (
    <Screen title="Heatmap">
      <div className="empty">
        <p>Comics with a month and a year show up here.</p>
      </div>
    </Screen>
  );
}

function MonthHeader() {
  const showComics = useShowComics();
  return (
    <div className="heatmap heatmap__months">
      <span />
      {MONTHS.map((month, index) => (
        <button
          key={month}
          type="button"
          aria-label={`Every ${month}`}
          onClick={() => showComics(exactFilters({ month: monthText(index + 1) }))}
        >
          {month[0]}
        </button>
      ))}
    </div>
  );
}

function YearRow({ year, heatmap }: { year: number; heatmap: HeatmapData }) {
  const showComics = useShowComics();
  const busiestCount = getMaxCount(heatmap);
  return (
    <Fragment>
      <button type="button" className="heatmap__year" onClick={() => showComics(exactFilters({ year: String(year) }))}>
        {year}
      </button>
      {MONTHS.map((name, index) => {
        const count = heatmap.get(year)?.get(index + 1) ?? 0;
        const month = { name, year, number: index + 1 };
        return <MonthCell key={name} month={month} count={count} intensity={count / busiestCount} />;
      })}
    </Fragment>
  );
}

interface MonthCellProps {
  month: { name: string; year: number; number: number };
  count: number;
  /** From 0 to 1, where 1 is the busiest month. */
  intensity: number;
}

function MonthCell({ month, count, intensity }: MonthCellProps) {
  const { settings } = useAppContext();
  const showComics = useShowComics();
  if (count === 0) return <span className="heatmap__cell" />;
  return (
    <button
      type="button"
      className="heatmap__cell"
      data-dark={intensity > WHITE_TEXT_FROM || undefined}
      style={{ backgroundColor: heatColor(intensity, settings) }}
      aria-label={`${month.name} ${month.year}: ${describeCount(count, COMICS)}`}
      onClick={() => showComics(exactFilters({ year: String(month.year), month: monthText(month.number) }))}
    >
      {count}
    </button>
  );
}

function Legend() {
  const { settings } = useAppContext();
  return (
    <div className="heatmap__legend">
      Fewer
      {HEATMAP_LEGEND.map((intensity) => (
        <span key={intensity} style={{ backgroundColor: heatColor(intensity, settings) }} />
      ))}
      More
    </div>
  );
}

function BusiestTiles({ heatmap }: { heatmap: HeatmapData }) {
  const month = getBusiestMonth(heatmap);
  const year = getBusiestYear(heatmap);
  return (
    <dl className="tiles">
      {month && <Tile label="Busiest month" value={month.month} detail={describeCount(month.count, COMICS)} />}
      {year && <Tile label="Busiest year" value={year.year} detail={describeCount(year.count, COMICS)} />}
    </dl>
  );
}
