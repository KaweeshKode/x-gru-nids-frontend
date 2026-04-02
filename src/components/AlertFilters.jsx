import React from "react";
import { Filter, Search } from "lucide-react";

export default function AlertFilters({
  labelFilter,
  setLabelFilter,
  searchText,
  setSearchText,
  minAlertScore,
  setMinAlertScore,
  sortMode,
  setSortMode,
  filterBlockStyle,
  plainInputStyle,
  plainSelectStyle,
  isMobile,
}) {
  return (
    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "18px" }}>
      <div style={{ ...filterBlockStyle, flex: isMobile ? "1 1 100%" : "1 1 230px", minWidth: 0 }}>
        <Filter size={16} color="#9f8dff" />
        <select value={labelFilter} onChange={(e) => setLabelFilter(e.target.value)} style={{ ...plainSelectStyle, minWidth: isMobile ? "0" : "148px", width: "100%" }}>
          <option value="suspicious_attack">Suspicious + attack</option>
          <option value="all">All</option>
          <option value="attack">Attack only</option>
          <option value="suspicious">Suspicious only</option>
          <option value="normal">Normal only</option>
        </select>
      </div>

      <div style={{ ...filterBlockStyle, flex: isMobile ? "1 1 100%" : "1 1 230px", minWidth: 0 }}>
        <Search size={16} color="#9f8dff" />
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search window or row"
          style={{ ...plainInputStyle, minWidth: 0, width: "100%" }}
        />
      </div>

      <div style={{ ...filterBlockStyle, flex: isMobile ? "1 1 100%" : "1 1 180px", minWidth: 0 }}>
        <span style={{ fontSize: "12px", letterSpacing: "0.45px", textTransform: "uppercase", color: "#9fb0d9" }}>Min alert</span>
        <input
          type="number"
          min="0"
          max="1"
          step="0.05"
          value={minAlertScore}
          onChange={(e) => setMinAlertScore(Number(e.target.value || 0))}
          style={{ ...plainInputStyle, width: isMobile ? "100%" : "70px", fontWeight: 600, textAlign: "right" }}
        />
      </div>

      <div style={{ ...filterBlockStyle, flex: isMobile ? "1 1 100%" : "1 1 210px", minWidth: 0 }}>
        <span style={{ fontSize: "12px", letterSpacing: "0.45px", textTransform: "uppercase", color: "#9fb0d9" }}>Sort</span>
        <select value={sortMode} onChange={(e) => setSortMode(e.target.value)} style={{ ...plainSelectStyle, minWidth: isMobile ? "0" : "132px", width: "100%" }}>
          <option value="severity">Severity</option>
          <option value="alert_score">Alert score</option>
          <option value="attack_prob">Attack probability</option>
        </select>
      </div>
    </div>
  );
}
