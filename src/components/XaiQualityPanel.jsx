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
      <div style={{ color: "#64748b", marginBottom: "6px" }}>{title}</div>
      <div style={{ fontSize: "28px", fontWeight: 700 }}>{value ?? "—"}</div>
      {hint ? <div style={{ marginTop: "6px", color: "#64748b", fontSize: "13px" }}>{hint}</div> : null}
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
        <h3 style={{ marginTop: 0, color: "#22365d" }}>XAI Quality</h3>
        <p style={{ color: "#64748b", marginBottom: 0 }}>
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
          <h3 style={{ marginTop: 0, color: "#22365d" }}>Explanation quality summary</h3>
          <p style={{ color: "#52637a", lineHeight: 1.6 }}>
            These metrics help the analyst understand whether local explanations are consistent and dependable.
            Jaccard measures SHAP-LIME agreement, fidelity reflects how well top features preserve the model decision,
            and stability reflects whether explanations stay similar under small perturbations.
          </p>
          <div style={{ ...explanationBannerStyle, background: "#f8fbff", borderColor: "#d9e7ff", color: "#22365d" }}>
            Analyst interpretation: {metricDescriptions.forensicTrust}
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, color: "#22365d" }}>Forensic trust snapshot</h3>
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
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="metric" />
              <YAxis domain={[0, 1]} />
              <Tooltip />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
