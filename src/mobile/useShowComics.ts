import { useNavigate } from "react-router-dom";
import type { Filters } from "../comics/domain/filters";
import { useAppContext } from "../hooks/useAppContext";
import { ROUTE } from "./routes.constants";

/** Opens Comics showing only what the filters match. */
export function useShowComics(): (filters: Filters) => void {
  const { setFilters, setUseOrFiltering } = useAppContext();
  const navigate = useNavigate();
  return (filters) => {
    setFilters(filters);
    // "Match any" would turn "this title and this issue" into nearly everything.
    setUseOrFiltering(false);
    navigate(ROUTE.comics);
  };
}
