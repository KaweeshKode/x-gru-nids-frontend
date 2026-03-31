import React from "react";

function MetricCard({ summaryCardStyle, title, value, hint }) {
  return (
    <div style={summaryCardStyle}>
      <div style={{ color: "#94a3b8", marginBottom: "6px" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700 }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#94a3b8", fontSize: "13px" }}>{hint}</div> : null}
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
}) {
  if (!summary) {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, color: "#e2e8f0" }}>Forensic Cases</h3>
        <p style={{ color: "#94a3b8", marginBottom: 0 }}>
          Upload a CSV to build forensic cases for the current analysis.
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

      <div style={{ display: "grid", gridTemplateColumns: "0.75fr 1.25fr", gap: "20px" }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, color: "#e2e8f0" }}>Top shared indicators</h3>
          {forensicSummary?.top_shared_indicators?.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {forensicSummary.top_shared_indicators.map((item) => (
                <span key={item} style={tagStyle}>
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ color: "#94a3b8" }}>Shared forensic indicators are not available yet.</p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, color: "#e2e8f0" }}>Priority forensic cases</h3>
          {forensicCases.length ? (
            <div style={{ maxHeight: "540px", overflow: "auto" }}>
              {forensicCases.map((item) => (
                <div key={item.case_id} style={forensicCaseStyle(item.predicted_label_name)}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
                    <strong>{item.case_id}</strong>
                    <span
                      style={{
                        fontWeight: 700,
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
                  <div style={{ color: "#94a3b8", marginBottom: "8px" }}>
                    Sample row: {item.sample_row_index} · Attack prob: {(item.probability_attack * 100).toFixed(1)}%
                  </div>
                  <div style={{ marginBottom: "8px", lineHeight: 1.5 }}>{item.plain_language_explanation}</div>
                  <div style={{ color: "#e2e8f0", fontWeight: 600, marginBottom: "6px" }}>
                    Recommendation: {item.analyst_recommendation}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "13px" }}>{item.explanation_quality_summary}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#94a3b8" }}>Forensic case summaries are not available yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
