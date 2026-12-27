import { Books, ChartBar, DotsThreeCircle, GridFour, Plus, type Icon } from "@phosphor-icons/react";
import { NavLink, useLocation } from "react-router-dom";
import { backToTop } from "./backToTop";
import { ROUTE } from "./routes.constants";
import { ICON_SIZE } from "./sizes.constants";

interface Tab {
  to: string;
  label: string;
  Icon: Icon;
  /** Screens reached from this tab, which keep it lit. */
  covers?: string[];
}

const LEADING: Tab[] = [
  { to: ROUTE.comics, label: "Comics", Icon: Books },
  { to: ROUTE.summary, label: "Summary", Icon: ChartBar },
];
const TRAILING: Tab[] = [
  { to: ROUTE.heatmap, label: "Heatmap", Icon: GridFour },
  {
    to: ROUTE.more,
    label: "More",
    Icon: DotsThreeCircle,
    covers: [
      ROUTE.import,
      ROUTE.export,
      ROUTE.preview,
      ROUTE.overstreet,
      ROUTE.settings,
      ROUTE.help,
      ROUTE.account,
      ROUTE.people,
    ],
  },
];

export function TabBar({ onAdd }: { onAdd: () => void }) {
  return (
    <nav className="tab-bar" aria-label="Tabs">
      {LEADING.map((tab) => (
        <TabLink key={tab.to} tab={tab} />
      ))}
      <button type="button" className="tab-bar__tab" onClick={onAdd}>
        <span className="tab-bar__add" aria-hidden="true">
          <Plus size={ICON_SIZE.inline} weight="bold" />
        </span>
        <span className="tab-bar__label">Add</span>
      </button>
      {TRAILING.map((tab) => (
        <TabLink key={tab.to} tab={tab} />
      ))}
    </nav>
  );
}

function TabLink({ tab }: { tab: Tab }) {
  const { pathname } = useLocation();
  const isOpen = pathname.startsWith(tab.to) || !!tab.covers?.includes(pathname);
  // Tapping the open tab goes back to the top, as on iPhone.
  const onClick = () => {
    if (pathname === tab.to) backToTop(document.querySelector(".screen-content") ?? undefined);
  };
  return (
    <NavLink to={tab.to} className="tab-bar__tab" data-open={isOpen || undefined} onClick={onClick}>
      <span className="tab-bar__glyph" aria-hidden="true">
        <tab.Icon size={ICON_SIZE.mark} weight={isOpen ? "fill" : "regular"} />
      </span>
      <span className="tab-bar__label">{tab.label}</span>
    </NavLink>
  );
}
