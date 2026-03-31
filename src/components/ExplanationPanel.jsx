import React from "react";
import { BarChart2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
} from "recharts";

const cardStyle = {
  padding: "18px",
  borderRadius: "16px",
  border: "1px solid #d9e2ef",
  background: "#fffcf5",
  boxShadow: "0 6px 18px rgba(12, 38, 84, 0.08)",
};

const explanationBannerStyle = {
  padding: "12px",
  background: "#fff8e8",
  border: "1px solid #f0deb4",
  borderRadius: "10px",
  marginBottom: "18px",
};

function buildSignedChartData(items = []) {
  return [...items]
    .sort((a, b) => Math.abs(a.weight) - Math.abs(b.weight))
    .map((item) => ({
      ...item,
      directionLabel: item.weight >= 0 ? "Toward predicted class" : "Against predicted class",
    }));
}

function getSymmetricDomain(items = []) {
  const maxAbs = Math.max(...items.map((item) => Math.abs(item.weight || 0)), 0.1);
  return [-maxAbs, maxAbs];
}

export default function ExplanationPanel({ selectedWindowId, explaining, xaiData }) {
  const limeData = buildSignedChartData(xaiData?.lime_weights || []);
  const shapData = buildSignedChartData(xaiData?.shap_weights || []);

  return (
    <div style={cardStyle}>
      <h3 style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: 0, color: "#7c5700" }}>
        <BarChart2 size={22} />
        3. Alert explanation
      </h3>

      {!selectedWindowId && !explaining && (
        <p style={{ color: "#7c6d45" }}>
          Choose a suspicious or attack window to inspect local SHAP and LIME indicators.
        </p>
      )}

      {explaining && (
        <p style={{ color: "#7c6d45" }}>Generating explanation for window #{selectedWindowId}...</p>
      )}

      {xaiData && (
        <>
          <div style={explanationBannerStyle}>
            <strong>Window #{xaiData.window_id}</strong> was predicted as{" "}
            <strong>{xaiData.predicted_label_name}</strong>.
            <div style={{ marginTop: "6px", fontSize: "13px", color: "#7c6d45" }}>
              Positive bars support the predicted class. Negative bars argue against it.
            </div>
          </div>

          <div style={{ marginBottom: "22px" }}>
            <h4 style={{ marginBottom: "10px", color: "#5f4b13" }}>LIME local indicators</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={limeData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <ReferenceLine x={0} stroke="#64748b" />
                <XAxis type="number" domain={getSymmetricDomain(limeData)} />
                <YAxis dataKey="feature_name" type="category" width={140} />
                <Tooltip
                  formatter={(value, name, props) => [
                    Number(value).toFixed(4),
                    props?.payload?.directionLabel || "Contribution",
                  ]}
                />
                <Bar dataKey="weight" radius={[0, 6, 6, 0]}>
                  {limeData.map((entry, index) => (
                    <Cell key={`lime-${index}`} fill={entry.weight >= 0 ? "#b45309" : "#2563eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h4 style={{ marginBottom: "10px", color: "#5f4b13" }}>SHAP aggregated indicators</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={shapData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <ReferenceLine x={0} stroke="#64748b" />
                <XAxis type="number" domain={getSymmetricDomain(shapData)} />
                <YAxis dataKey="feature_name" type="category" width={140} />
                <Tooltip
                  formatter={(value, name, props) => [
                    Number(value).toFixed(4),
                    props?.payload?.directionLabel || "Contribution",
                  ]}
                />
                <Bar dataKey="weight" radius={[0, 6, 6, 0]}>
                  {shapData.map((entry, index) => (
                    <Cell key={`shap-${index}`} fill={entry.weight >= 0 ? "#b91c1c" : "#2563eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}