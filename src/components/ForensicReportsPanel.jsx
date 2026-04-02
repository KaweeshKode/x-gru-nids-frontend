import React from "react";

function MetricCard({ summaryCardStyle, title, value, hint }) {
  return (
    <div style={summaryCardStyle}>
      <div style={{ color: "#aab4e4", marginBottom: "8px", fontSize: "12px", letterSpacing: "0.45px", textTransform: "uppercase" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700, color: "#ecf4ff" }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#96a7d4", fontSize: "13px" }}>{hint}</div> : null}
    </div>
  );
}

export default function ForensicReportsPanel({
  summary,
  forensicSummary,
  forensicCases,
  summaryCardStyle,
  cardStyle,
  tagStyle,
  forensicCaseStyle,
  formatMetric,
  isMobile,
  isTablet,
}) {
  if (!summary) {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Forensic Cases</h3>
        <p style={{ color: "#94a3b8", marginBottom: 0, fontSize: "14px", lineHeight: 1.5 }}>
          Upload a CSV to generate forensic case summaries for the current analysis.
        </p>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "20px" }}>
        <MetricCard summaryCardStyle={summaryCardStyle} title="Forensic Cases" value={forensicSummary?.forensic_case_count ?? "—"} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="Mean Jaccard" value={formatMetric(forensicSummary?.mean_jaccard_similarity)} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="SHAP Fidelity" value={formatMetric(forensicSummary?.mean_shap_fidelity)} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="LIME Fidelity" value={formatMetric(forensicSummary?.mean_lime_fidelity)} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="SHAP Stability" value={formatMetric(forensicSummary?.mean_shap_stability)} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="LIME Stability" value={formatMetric(forensicSummary?.mean_lime_stability)} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "0.75fr 1.25fr", gap: "20px" }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Top shared indicators</h3>
          {forensicSummary?.top_shared_indicators?.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {forensicSummary.top_shared_indicators.map((item) => (
                <span key={item} style={tagStyle}>
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ color: "#94a3b8", fontSize: "14px" }}>Shared forensic indicators are not available yet.</p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Priority cases</h3>
          {forensicCases.length ? (
            <div style={{ maxHeight: isMobile ? "420px" : "540px", overflow: "auto" }}>
              {forensicCases.map((item) => (
                <div key={item.case_id} style={forensicCaseStyle(item.predicted_label_name)}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
                    <strong style={{ color: "#e2e8f0", fontSize: "14px", fontWeight: 600 }}>{item.case_id}</strong>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: "12px",
                        letterSpacing: "0.3px",
                        color:
                          item.predicted_label_name === "attack"
                            ? "#ff8ea4"
                            : item.predicted_label_name === "suspicious"
                              ? "#ffd18c"
                              : "#78efe0",
                      }}
                    >
                      {item.predicted_label_name}
                    </span>
                  </div>
                  <div style={{ color: "#94a3b8", marginBottom: "8px", fontSize: "13px", lineHeight: 1.5 }}>
                    Sample row: {item.sample_row_index} · Attack prob: {(item.probability_attack * 100).toFixed(1)}%
                  </div>
                  <div style={{ marginBottom: "8px", lineHeight: 1.5, fontSize: "14px", color: "#cbd5e1" }}>{item.plain_language_explanation}</div>
                  <div style={{ color: "#d7ccff", fontWeight: 600, marginBottom: "6px", fontSize: "13px" }}>
                    Suggested action: {item.analyst_recommendation}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "13px", lineHeight: 1.4 }}>{item.explanation_quality_summary}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#94a3b8", fontSize: "14px" }}>Forensic case summaries are not available yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
