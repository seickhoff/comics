import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { normalizeComicBook } from "../utils/normalizeComicBook";
import { AccountScreen } from "./screens/AccountScreen";
import { ComicsScreen } from "./screens/ComicsScreen";
import { ExportScreen } from "./screens/ExportScreen";
import { HeatmapScreen } from "./screens/HeatmapScreen";
import { HelpScreen } from "./screens/HelpScreen";
import { ImportScreen } from "./screens/ImportScreen";
import { MoreScreen } from "./screens/MoreScreen";
import { OverstreetScreen } from "./screens/OverstreetScreen";
import { PeopleScreen } from "./screens/PeopleScreen";
import { PreviewScreen } from "./screens/PreviewScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { SummaryScreen } from "./screens/SummaryScreen";
import { SummarySectionScreen } from "./screens/SummarySectionScreen";
import { FORM_MODE, type ComicSubmission } from "../comics/adapters/useComicForm";
import { usePhoneLook } from "../shared/adapters/usePhoneLook";
import { ComicSheet } from "./comicForm/ComicSheet";
import { ROUTE } from "./routes.constants";
import { TabBar } from "./TabBar";

export function MobileApp() {
  usePhoneLook();
  const { jsonData, setJsonData } = useAppContext();
  const { pathname } = useLocation();
  const [isAdding, setIsAdding] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  const addComic = ({ comic }: ComicSubmission) => {
    setJsonData((comics) => [...comics, normalizeComicBook(comic)]);
    setIsAdding(false);
  };
  const openAdd = () => setIsAdding(true);

  /** Then the Comics screen puts its own toolbar where the tab bar is. */
  const isChoosingComics = isSelecting && pathname === ROUTE.comics;

  return (
    <div className="ios app-frame">
      <Routes>
        <Route
          path={ROUTE.comics}
          element={<ComicsScreen isSelecting={isSelecting} setIsSelecting={setIsSelecting} onAdd={openAdd} />}
        />
        <Route path={ROUTE.summary} element={<SummaryScreen onAdd={openAdd} />} />
        <Route path={`${ROUTE.summary}/:section`} element={<SummarySectionScreen />} />
        <Route path={ROUTE.heatmap} element={<HeatmapScreen onAdd={openAdd} />} />
        <Route path={ROUTE.more} element={<MoreScreen />} />
        <Route path={ROUTE.import} element={<ImportScreen />} />
        <Route path={ROUTE.export} element={<ExportScreen />} />
        <Route path={ROUTE.preview} element={<PreviewScreen />} />
        <Route path={ROUTE.overstreet} element={<OverstreetScreen onAdd={openAdd} />} />
        <Route path={ROUTE.settings} element={<SettingsScreen />} />
        <Route path={ROUTE.help} element={<HelpScreen />} />
        <Route path={ROUTE.account} element={<AccountScreen />} />
        <Route path={ROUTE.people} element={<PeopleScreen />} />
        <Route path="/file" element={<Navigate to={ROUTE.more} replace />} />
        <Route path="*" element={<Navigate to={ROUTE.comics} replace />} />
      </Routes>
      {!isChoosingComics && <TabBar onAdd={openAdd} />}
      {isAdding && (
        <ComicSheet
          mode={FORM_MODE.add}
          existingComics={jsonData}
          onSubmit={addComic}
          onClose={() => setIsAdding(false)}
        />
      )}
    </div>
  );
}
