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
      <div style={{ color: "#9bb2d5", marginBottom: "8px", fontSize: "12px", letterSpacing: "0.45px", textTransform: "uppercase" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700, color: "#ecf4ff" }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#89a4cb", fontSize: "13px" }}>{hint}</div> : null}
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

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Explanation quality summary</h3>
          <p style={{ color: "#89a4cb", lineHeight: 1.6, fontSize: "14px", margin: "0 0 16px 0" }}>
            These metrics help the analyst understand whether local explanations are consistent and dependable.
            Jaccard measures SHAP-LIME agreement, fidelity reflects how well top features preserve the model decision,
            and stability reflects whether explanations stay similar under small perturbations.
          </p>
          <div style={{ ...explanationBannerStyle, background: "rgba(29, 78, 137, 0.25)", borderColor: "rgba(73, 197, 255, 0.3)", color: "#c7e3ff" }}>
            Analyst interpretation: {metricDescriptions.forensicTrust}
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: "16px", color: "#e2e8f0", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>Forensic trust snapshot</h3>
          <div
            style={{
              borderRadius: "12px",
              border: "1px solid rgba(67, 129, 238, 0.28)",
              background: "rgba(7, 18, 41, 0.58)",
              padding: "10px 8px 6px",
            }}
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { metric: "Jaccard", value: xaiQuality?.mean_jaccard_similarity || 0 },
                  { metric: "SHAP Fid", value: xaiQuality?.mean_shap_fidelity || 0 },
                  { metric: "LIME Fid", value: xaiQuality?.mean_lime_fidelity || 0 },
                  { metric: "SHAP Stab", value: xaiQuality?.mean_shap_stability || 0 },
                  { metric: "LIME Stab", value: xaiQuality?.mean_lime_stability || 0 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="metric" stroke="#64748b" style={{ fontSize: "12px" }} />
                <YAxis domain={[0, 1]} stroke="#64748b" style={{ fontSize: "12px" }} />
                <Tooltip
                  cursor={{ fill: "rgba(90, 140, 220, 0.12)" }}
                  contentStyle={{
                    background: "rgba(9, 18, 40, 0.96)",
                    border: "1px solid rgba(105, 151, 231, 0.35)",
                    borderRadius: "10px",
                    color: "#e2e8f0",
                    boxShadow: "0 10px 28px rgba(2, 7, 24, 0.45)",
                  }}
                  labelStyle={{ color: "#c6d6f2", fontWeight: 600 }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#49c5ff" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
