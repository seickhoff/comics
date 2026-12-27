import { useMemo } from "react";
import { rankCollection } from "../comics/domain/rankings";
import { calculateStatistics } from "../comics/domain/statistics";
import { useAppContext } from "../hooks/useAppContext";

export function useRankings() {
  const { jsonData } = useAppContext();
  return useMemo(() => {
    const statistics = calculateStatistics(jsonData);
    return { statistics, rankings: rankCollection(statistics) };
  }, [jsonData]);
}
