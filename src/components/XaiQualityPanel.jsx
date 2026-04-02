import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { metricDescriptions } from "../data/metricDescriptions";

function MetricCard({ summaryCardStyle, title, value, hint }) {
  return (
    <div style={summaryCardStyle}>
      <div style={{ color: "#aab4e4", marginBottom: "8px", fontSize: "12px", letterSpacing: "0.45px", textTransform: "uppercase" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700, color: "#ecf4ff" }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#96a7d4", fontSize: "13px" }}>{hint}</div> : null}
    </div>
  );
}

export default function XaiQualityPanel({
  summary,
  xaiQuality,
  cardStyle,
  summaryCardStyle,
  explanationBannerStyle,
  formatMetric,
  isMobile,
  isTablet,
}) {
  if (!summary) {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>XAI Quality</h3>
        <p style={{ color: "#94a3b8", marginBottom: 0, fontSize: "14px", lineHeight: 1.5 }}>
          Upload a CSV to compute XAI quality metrics for the current analysis.
        </p>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "20px" }}>
        <MetricCard summaryCardStyle={summaryCardStyle} title="Mean Jaccard" value={formatMetric(xaiQuality?.mean_jaccard_similarity)} hint={metricDescriptions.meanJaccard} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="SHAP Fidelity" value={formatMetric(xaiQuality?.mean_shap_fidelity)} hint={metricDescriptions.shapFidelity} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="LIME Fidelity" value={formatMetric(xaiQuality?.mean_lime_fidelity)} hint={metricDescriptions.limeFidelity} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="SHAP Stability" value={formatMetric(xaiQuality?.mean_shap_stability)} hint={metricDescriptions.shapStability} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="LIME Stability" value={formatMetric(xaiQuality?.mean_lime_stability)} hint={metricDescriptions.limeStability} />
        <MetricCard summaryCardStyle={summaryCardStyle} title="Explained Cases" value={xaiQuality?.explained_case_count ?? "—"} hint={metricDescriptions.explainedCases} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isTablet ? "1fr" : "1fr 1fr", gap: "20px" }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Explanation quality summary</h3>
          <p style={{ color: "#96a7d4", lineHeight: 1.6, fontSize: "14px", margin: "0 0 16px 0" }}>
            These metrics help assess whether local explanations are consistent and dependable.
            Jaccard measures SHAP-LIME agreement, fidelity reflects how well top features preserve the model decision,
            and stability reflects whether explanations stay similar under small perturbations.
          </p>
          <div style={{ ...explanationBannerStyle, background: "rgba(57, 44, 122, 0.28)", borderColor: "rgba(133, 112, 248, 0.36)", color: "#d8ccff" }}>
            Interpretation: {metricDescriptions.forensicTrust}
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "16px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Forensic trust snapshot</h3>
          <div
            style={{
              borderRadius: "12px",
              border: "1px solid rgba(108, 96, 236, 0.28)",
              background: "rgba(14, 20, 46, 0.62)",
              padding: "10px 8px 6px",
            }}
          >
            <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
              <BarChart
                data={[
                  { metric: "Jaccard", value: xaiQuality?.mean_jaccard_similarity || 0 },
                  { metric: "SHAP Fid", value: xaiQuality?.mean_shap_fidelity || 0 },
                  { metric: "LIME Fid", value: xaiQuality?.mean_lime_fidelity || 0 },
                  { metric: "SHAP Stab", value: xaiQuality?.mean_shap_stability || 0 },
                  { metric: "LIME Stab", value: xaiQuality?.mean_lime_stability || 0 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
                <XAxis dataKey="metric" stroke="#8c99c4" style={{ fontSize: "12px" }} />
                <YAxis domain={[0, 1]} stroke="#8c99c4" style={{ fontSize: "12px" }} />
                <Tooltip
                  cursor={{ fill: "rgba(124, 109, 234, 0.12)" }}
                  contentStyle={{
                    background: "rgba(14, 20, 46, 0.96)",
                    border: "1px solid rgba(146, 132, 246, 0.36)",
                    borderRadius: "10px",
                    color: "#e2e8f0",
                    boxShadow: "0 10px 28px rgba(2, 7, 24, 0.45)",
                  }}
                  labelStyle={{ color: "#d0d7f7", fontWeight: 600 }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#6d5df6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
