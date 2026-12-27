import { Container, Row, Col, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { HEATMAP_CONFIG } from "../config/constants";
import {
  calculateHeatmapData,
  getBusiestMonth,
  getBusiestYear,
  getMaxCount,
  heatColor,
  yearsCovered,
} from "../comics/domain/heatmap";
import { MONTHS } from "../comics/domain/months";
import { EmptyState } from "../components/EmptyState";

export function Heatmap() {
  const { jsonData, setFilters, settings } = useAppContext();
  const navigate = useNavigate();

  const heatmapData = calculateHeatmapData(jsonData);

  const years = yearsCovered(heatmapData);
  const months = MONTHS;
  const maxCount = getMaxCount(heatmapData);

  // Handle click on heatmap cell to navigate to maintenance page with filters
  const handleCellClick = (year: number, month: number, count: number) => {
    if (count === 0) return; // Don't navigate if no comics

    // Pad month to 2 digits (e.g., "01", "02", etc.)
    const paddedMonth = month.toString().padStart(2, "0");

    // Reset filters and set only year and month
    setFilters({
      year: `^${year}$`, // Exact match for year
      month: `^${paddedMonth}$`, // Exact match for month (padded)
    } as Record<string, string>);

    // Navigate to maintenance page
    navigate("/maintenance");
  };

  // Handle click on year label to filter by year
  const handleYearClick = (year: number) => {
    // Reset filters and set only year
    setFilters({
      year: `^${year}$`, // Exact match for year
    } as Record<string, string>);

    // Navigate to maintenance page
    navigate("/maintenance");
  };

  // Handle click on month label to filter by month across all years
  const handleMonthClick = (monthIndex: number) => {
    // monthIndex is 0-based (0 = Jan, 11 = Dec)
    // Convert to 1-based and pad (1 = "01", 12 = "12")
    const paddedMonth = (monthIndex + 1).toString().padStart(2, "0");

    // Reset filters and set only month
    setFilters({
      month: `^${paddedMonth}$`, // Exact match for month (padded)
    } as Record<string, string>);

    // Navigate to maintenance page
    navigate("/maintenance");
  };

  const getColor = (count: number) =>
    count === 0 ? HEATMAP_CONFIG.COLORS.EMPTY : heatColor(count / maxCount, settings);

  return (
    <Container className="mt-4">
      <h1 className="mb-4">Collection Heatmap</h1>

      {jsonData.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Summary Statistics - Compact */}
          {/* Desktop: horizontal badges centered */}
          <div className="mb-3 d-none d-md-flex flex-wrap gap-2 justify-content-center">
            <span
              className="badge bg-light text-dark border"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Years: {years.length}
              {years.length > 0 && (
                <span className="ms-2 opacity-75">
                  ({years[0]} - {years[years.length - 1]})
                </span>
              )}
            </span>
            <span
              className="badge bg-light text-dark border"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Most Active Month: {getBusiestMonth(heatmapData)?.month || "N/A"}
              {getBusiestMonth(heatmapData) && (
                <span className="ms-2 opacity-75">({getBusiestMonth(heatmapData)?.count} comics)</span>
              )}
            </span>
            <span
              className="badge bg-light text-dark border"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Most Active Year: {getBusiestYear(heatmapData)?.year || "N/A"}
              {getBusiestYear(heatmapData) && (
                <span className="ms-2 opacity-75">({getBusiestYear(heatmapData)?.count} comics)</span>
              )}
            </span>
          </div>

          {/* Mobile: full-width badges stacked */}
          <div className="mb-3 d-md-none d-flex flex-column gap-2">
            <span
              className="badge bg-light text-dark border w-100"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Years: {years.length}
              {years.length > 0 && (
                <span className="ms-2 opacity-75">
                  ({years[0]} - {years[years.length - 1]})
                </span>
              )}
            </span>
            <span
              className="badge bg-light text-dark border w-100"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Most Active Month: {getBusiestMonth(heatmapData)?.month || "N/A"}
              {getBusiestMonth(heatmapData) && (
                <span className="ms-2 opacity-75">({getBusiestMonth(heatmapData)?.count} comics)</span>
              )}
            </span>
            <span
              className="badge bg-light text-dark border w-100"
              style={{ fontSize: "0.875rem", padding: "0.5rem 0.75rem" }}
            >
              Most Active Year: {getBusiestYear(heatmapData)?.year || "N/A"}
              {getBusiestYear(heatmapData) && (
                <span className="ms-2 opacity-75">({getBusiestYear(heatmapData)?.count} comics)</span>
              )}
            </span>
          </div>

          {/* Heatmap - Desktop */}
          <Row className="d-none d-md-block">
            <Col>
              <Card>
                <Card.Body style={{ overflowX: "auto" }}>
                  <div style={{ minWidth: "800px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    {/* Month labels header */}
                    <div className="d-flex mb-2">
                      <div style={{ width: HEATMAP_CONFIG.DESKTOP.YEAR_LABEL_WIDTH, flexShrink: 0 }} />
                      {months.map((month, idx) => (
                        <div
                          key={idx}
                          className="text-center fw-bold"
                          style={{
                            width: `${settings.heatmapCellSize}px`,
                            fontSize: HEATMAP_CONFIG.DESKTOP.FONT_SIZE_BASE,
                            flexShrink: 0,
                            cursor: "pointer",
                          }}
                          title={`View all comics from ${month}`}
                          onClick={() => handleMonthClick(idx)}
                        >
                          {month}
                        </div>
                      ))}
                    </div>

                    {/* Year rows */}
                    {years.map((year) => {
                      const monthData = heatmapData.get(year) || new Map();
                      return (
                        <div key={year} className="d-flex mb-1">
                          {/* Year label */}
                          <div
                            className="text-end pe-2 fw-bold"
                            style={{
                              width: HEATMAP_CONFIG.DESKTOP.YEAR_LABEL_WIDTH,
                              flexShrink: 0,
                              fontSize: HEATMAP_CONFIG.DESKTOP.FONT_SIZE_BASE,
                              lineHeight: HEATMAP_CONFIG.DESKTOP.CELL_HEIGHT,
                              cursor: "pointer",
                            }}
                            title={`View all comics from ${year}`}
                            onClick={() => handleYearClick(year)}
                          >
                            {year}
                          </div>

                          {/* Month cells */}
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => {
                            const count = monthData.get(month) || 0;
                            return (
                              <div
                                key={month}
                                className="d-flex align-items-center justify-content-center position-relative"
                                style={{
                                  width: `${settings.heatmapCellSize}px`,
                                  height: HEATMAP_CONFIG.DESKTOP.CELL_HEIGHT,
                                  flexShrink: 0,
                                  backgroundColor: getColor(count),
                                  border: "1px solid #ddd",
                                  cursor: count > 0 ? "pointer" : "default",
                                  fontSize: HEATMAP_CONFIG.DESKTOP.FONT_SIZE_CELL,
                                }}
                                title={
                                  count > 0
                                    ? `${months[month - 1]} ${year}: ${count} comic${count !== 1 ? "s" : ""}`
                                    : ""
                                }
                                onClick={() => handleCellClick(year, month, count)}
                              >
                                {count > 0 && (
                                  <span style={{ color: count / maxCount > 0.5 ? "white" : "#333" }}>{count}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Heatmap - Mobile */}
          <Row className="d-md-none">
            <Col>
              <Card>
                <Card.Body className="p-2">
                  {/* Month labels header */}
                  <div className="d-flex mb-1">
                    <div
                      style={{
                        width: HEATMAP_CONFIG.MOBILE.YEAR_LABEL_WIDTH,
                        flexShrink: 0,
                        fontSize: HEATMAP_CONFIG.MOBILE.FONT_SIZE_BASE,
                      }}
                    />
                    {months.map((month, idx) => (
                      <div
                        key={idx}
                        className="text-center fw-bold"
                        style={{
                          flex: 1,
                          fontSize: HEATMAP_CONFIG.MOBILE.FONT_SIZE_CELL,
                          minWidth: HEATMAP_CONFIG.MOBILE.MONTH_LABEL_WIDTH,
                          padding: "2px 0",
                          cursor: "pointer",
                        }}
                        title={`View all comics from ${month}`}
                        onClick={() => handleMonthClick(idx)}
                      >
                        {month.substring(0, 1)}
                      </div>
                    ))}
                  </div>

                  {/* Year rows */}
                  {years.map((year) => {
                    const monthData = heatmapData.get(year) || new Map();
                    return (
                      <div key={year} className="d-flex mb-1">
                        {/* Year label */}
                        <div
                          className="text-end pe-1 fw-bold"
                          style={{
                            width: HEATMAP_CONFIG.MOBILE.YEAR_LABEL_WIDTH,
                            flexShrink: 0,
                            fontSize: HEATMAP_CONFIG.MOBILE.FONT_SIZE_BASE,
                            lineHeight: HEATMAP_CONFIG.MOBILE.CELL_HEIGHT,
                            cursor: "pointer",
                          }}
                          title={`View all comics from ${year}`}
                          onClick={() => handleYearClick(year)}
                        >
                          {year}
                        </div>

                        {/* Month cells */}
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => {
                          const count = monthData.get(month) || 0;
                          return (
                            <div
                              key={month}
                              className="d-flex align-items-center justify-content-center"
                              style={{
                                flex: 1,
                                minWidth: HEATMAP_CONFIG.MOBILE.CELL_WIDTH,
                                height: HEATMAP_CONFIG.MOBILE.CELL_HEIGHT,
                                backgroundColor: getColor(count),
                                border: "1px solid #ddd",
                                fontSize: HEATMAP_CONFIG.MOBILE.FONT_SIZE_CELL,
                                cursor: count > 0 ? "pointer" : "default",
                              }}
                              onClick={() => handleCellClick(year, month, count)}
                            >
                              {count > 0 && (
                                <span style={{ color: count / maxCount > 0.5 ? "white" : "#333" }}>{count}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Legend - Desktop */}
          <Row className="mt-4 mb-4 d-none d-md-block">
            <Col>
              <Card>
                <Card.Body className="d-flex align-items-center justify-content-center gap-3">
                  <span className="text-muted">Less</span>
                  <div className="d-flex">
                    {Array.from({ length: HEATMAP_CONFIG.LEGEND.DESKTOP_GRADIENT_BOXES }, (_, idx) => {
                      const intensity = idx / (HEATMAP_CONFIG.LEGEND.DESKTOP_GRADIENT_BOXES - 1);
                      return (
                        <div
                          key={idx}
                          style={{
                            width: HEATMAP_CONFIG.LEGEND.BOX_WIDTH_DESKTOP,
                            height: HEATMAP_CONFIG.LEGEND.BOX_HEIGHT,
                            backgroundColor:
                              intensity === 0 ? HEATMAP_CONFIG.COLORS.EMPTY : heatColor(intensity, settings),
                            border: "1px solid #ddd",
                          }}
                        />
                      );
                    })}
                  </div>
                  <span className="text-muted">More</span>
                  <span className="badge bg-light text-dark border ms-3">Max: {maxCount} comics/month</span>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Legend - Mobile */}
          <Row className="mt-4 mb-4 d-md-none">
            <Col>
              <Card>
                <Card.Body className="text-center">
                  <div className="d-flex align-items-center justify-content-center gap-3 mb-2">
                    <span className="text-muted">Less</span>
                    <div className="d-flex gap-1">
                      {Array.from({ length: HEATMAP_CONFIG.LEGEND.MOBILE_GRADIENT_BOXES }, (_, idx) => {
                        const intensity = idx / (HEATMAP_CONFIG.LEGEND.MOBILE_GRADIENT_BOXES - 1);
                        return (
                          <div
                            key={idx}
                            style={{
                              width: HEATMAP_CONFIG.LEGEND.BOX_WIDTH_MOBILE,
                              height: HEATMAP_CONFIG.LEGEND.BOX_HEIGHT,
                              backgroundColor:
                                intensity === 0 ? HEATMAP_CONFIG.COLORS.EMPTY : heatColor(intensity, settings),
                              border: "1px solid #ddd",
                            }}
                          />
                        );
                      })}
                    </div>
                    <span className="text-muted">More</span>
                  </div>
                  <div>
                    <span className="badge bg-light text-dark border">Max: {maxCount} comics/month</span>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
}
