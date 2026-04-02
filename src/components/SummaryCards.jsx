import React from "react";

function MetricCard({ summaryCardStyle, title, value, hint, isMobile }) {
  const isAttack = title === "Attack";
  const isSuspicious = title === "Suspicious";
  const isNormal = title === "Normal";
  const isFocus = title === "Suspicious + Attack";

  return (
    <div
      style={{
        ...summaryCardStyle,
        minWidth: isMobile ? "calc(50% - 8px)" : summaryCardStyle.minWidth,
        flex: isMobile ? "1 1 calc(50% - 8px)" : summaryCardStyle.flex,
        background: isFocus
          ? "linear-gradient(165deg, rgba(12, 39, 83, 0.95), rgba(8, 24, 55, 0.9))"
          : summaryCardStyle.background,
        borderColor: isAttack
          ? "rgba(255, 100, 124, 0.5)"
          : isSuspicious
            ? "rgba(255, 185, 82, 0.46)"
            : isNormal
              ? "rgba(41, 211, 192, 0.5)"
              : isFocus
                ? "rgba(73, 197, 255, 0.55)"
                : summaryCardStyle.border,
        boxShadow: isFocus
          ? "0 14px 30px rgba(2, 7, 24, 0.5), inset 0 1px 0 rgba(128, 186, 255, 0.16), 0 0 24px rgba(45, 197, 255, 0.2)"
          : summaryCardStyle.boxShadow,
      }}
    >
      <div
        style={{
          color: "#9bb2d5",
          marginBottom: "8px",
          fontSize: "12px",
          letterSpacing: "0.45px",
          textTransform: "uppercase",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: "30px",
          fontWeight: 700,
          color: isAttack
            ? "#ff8ea4"
            : isSuspicious
              ? "#ffd18c"
              : isNormal
                ? "#78efe0"
                : "#ecf4ff",
        }}
      >
        {value ?? "—"}
      </div>
      {hint ? (
        <div style={{ marginTop: "6px", color: "#89a4cb", fontSize: "13px" }}>
          {hint}
        </div>
      ) : null}
    </div>
  );
}

export default function SummaryCards({ summaryCardStyle, summary, isMobile }) {
  const counts = summary?.label_counts || {
    normal: 0,
    suspicious: 0,
    attack: 0,
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      {isMobile ? (
        <div
          style={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Total Rows"
            value={summary?.total_rows}
          />
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Sequence Windows"
            value={summary?.total_windows}
          />
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Suspicious + Attack"
            value={summary?.suspicious_or_attack_windows}
            hint="Requires attention"
          />
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Normal"
            value={counts.normal}
          />
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Suspicious"
            value={counts.suspicious}
          />
          <MetricCard
            summaryCardStyle={summaryCardStyle}
            isMobile={isMobile}
            title="Attack"
            value={counts.attack}
          />
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Total Rows"
              value={summary?.total_rows}
            />
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Sequence Windows"
              value={summary?.total_windows}
            />
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Suspicious + Attack"
              value={summary?.suspicious_or_attack_windows}
              hint="Requires attention"
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Normal"
              value={counts.normal}
            />
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Suspicious"
              value={counts.suspicious}
            />
            <MetricCard
              summaryCardStyle={summaryCardStyle}
              isMobile={isMobile}
              title="Attack"
              value={counts.attack}
            />
          </div>
        </div>
      )}
    </div>
  );
}
