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
  padding: "20px",
  borderRadius: "16px",
  border: "1px solid rgba(67, 129, 238, 0.36)",
  background: "linear-gradient(160deg, rgba(11, 28, 63, 0.9), rgba(8, 19, 44, 0.88))",
  boxShadow:
    "0 14px 32px rgba(2, 7, 24, 0.48), inset 0 1px 0 rgba(127, 185, 255, 0.1)",
};

const explanationBannerStyle = {
  padding: "12px 14px",
  background: "rgba(51, 35, 8, 0.44)",
  border: "1px solid rgba(255, 181, 71, 0.45)",
  borderRadius: "12px",
  marginBottom: "18px",
  color: "#ffdca1",
  lineHeight: 1.5,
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
      <h3 style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: 0, marginBottom: "14px", color: "#ecf4ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>
        <BarChart2 size={22} color="#28d7ff" />
        3. Alert explanation
      </h3>

      {!selectedWindowId && !explaining && (
        <p style={{ color: "#9ab1d6", marginTop: 0, fontSize: "14px", lineHeight: 1.5 }}>
          Choose a suspicious or attack window to inspect local SHAP and LIME explanations.
        </p>
      )}

      {explaining && (
        <p style={{ color: "#9ab1d6", marginTop: 0, fontSize: "14px", lineHeight: 1.5 }}>Generating explanation for window #{selectedWindowId}...</p>
      )}

      {xaiData && (
        <>
          <div style={explanationBannerStyle}>
            <strong>Window #{xaiData.window_id}</strong> was predicted as{" "}
            <strong>{xaiData.predicted_label_name}</strong>.
            <div style={{ marginTop: "6px", fontSize: "13px", color: "#f2d39a" }}>
              Positive bars support the predicted class. Negative bars argue against it.
            </div>
          </div>

          <div style={{ marginBottom: "22px" }}>
            <h4 style={{ marginBottom: "10px", color: "#bed6fb", fontSize: "14px", letterSpacing: "0.3px", textTransform: "uppercase" }}>LIME local explanations</h4>
            <div
              style={{
                borderRadius: "12px",
                border: "1px solid rgba(67, 129, 238, 0.28)",
                background: "rgba(7, 18, 41, 0.58)",
                padding: "10px 8px 6px",
              }}
            >
              <ResponsiveContainer width="100%" height={250}>
              <BarChart data={limeData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(111, 153, 231, 0.2)" />
                <ReferenceLine x={0} stroke="rgba(129, 155, 202, 0.8)" />
                <XAxis type="number" domain={getSymmetricDomain(limeData)} tick={{ fill: "#adc2e4", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
                <YAxis dataKey="feature_name" type="category" width={140} tick={{ fill: "#c8daf6", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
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
                  formatter={(value, name, props) => [
                    Number(value).toFixed(4),
                    props?.payload?.directionLabel || "Contribution",
                  ]}
                />
                <Bar dataKey="weight" radius={[0, 6, 6, 0]}>
                  {limeData.map((entry, index) => (
                    <Cell key={`lime-${index}`} fill={entry.weight >= 0 ? "#ffb547" : "#35b7ff"} />
                  ))}
                </Bar>
              </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: "10px", color: "#bed6fb", fontSize: "14px", letterSpacing: "0.3px", textTransform: "uppercase" }}>SHAP aggregated explanations</h4>
            <div
              style={{
                borderRadius: "12px",
                border: "1px solid rgba(67, 129, 238, 0.28)",
                background: "rgba(7, 18, 41, 0.58)",
                padding: "10px 8px 6px",
              }}
            >
              <ResponsiveContainer width="100%" height={250}>
              <BarChart data={shapData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(111, 153, 231, 0.2)" />
                <ReferenceLine x={0} stroke="rgba(129, 155, 202, 0.8)" />
                <XAxis type="number" domain={getSymmetricDomain(shapData)} tick={{ fill: "#adc2e4", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
                <YAxis dataKey="feature_name" type="category" width={140} tick={{ fill: "#c8daf6", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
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
                  formatter={(value, name, props) => [
                    Number(value).toFixed(4),
                    props?.payload?.directionLabel || "Contribution",
                  ]}
                />
                <Bar dataKey="weight" radius={[0, 6, 6, 0]}>
                  {shapData.map((entry, index) => (
                    <Cell key={`shap-${index}`} fill={entry.weight >= 0 ? "#ff5a72" : "#35b7ff"} />
                  ))}
                </Bar>
              </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}