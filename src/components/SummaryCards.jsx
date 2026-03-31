import React from "react";

function MetricCard({ summaryCardStyle, title, value, hint }) {
  return (
    <div style={summaryCardStyle}>
      <div style={{ color: "#64748b", marginBottom: "6px" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700 }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#64748b", fontSize: "13px" }}>{hint}</div> : null}
    </div>
  );
}

export default function SummaryCards({ summaryCardStyle, summary }) {
  const counts = summary?.label_counts || { normal: 0, suspicious: 0, attack: 0 };

  return (
    <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "20px" }}>
      <MetricCard summaryCardStyle={summaryCardStyle} title="Total Rows" value={summary?.total_rows} />
      <MetricCard summaryCardStyle={summaryCardStyle} title="Sequence Windows" value={summary?.total_windows} />
      <MetricCard
        summaryCardStyle={summaryCardStyle}
        title="Suspicious + Attack"
        value={summary?.suspicious_or_attack_windows}
        hint="Analyst attention required"
      />
      <MetricCard summaryCardStyle={summaryCardStyle} title="Normal" value={counts.normal} />
      <MetricCard summaryCardStyle={summaryCardStyle} title="Suspicious" value={counts.suspicious} />
      <MetricCard summaryCardStyle={summaryCardStyle} title="Attack" value={counts.attack} />
    </div>
  );
}
