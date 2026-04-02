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

const defaultCardStyle = {
  padding: "20px",
  borderRadius: "16px",
  border: "1px solid rgba(108, 96, 236, 0.36)",
  background: "linear-gradient(160deg, rgba(20, 29, 64, 0.9), rgba(14, 20, 46, 0.88))",
  boxShadow:
    "0 14px 32px rgba(2, 7, 24, 0.48), inset 0 1px 0 rgba(170, 154, 255, 0.1)",
};

const defaultExplanationBannerStyle = {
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

export default function ExplanationPanel({ selectedWindowId, explaining, xaiData, isMobile, cardStyle, explanationBannerStyle }) {
  const limeData = buildSignedChartData(xaiData?.lime_weights || []);
  const shapData = buildSignedChartData(xaiData?.shap_weights || []);

  return (
    <div
      style={{
        ...(cardStyle || defaultCardStyle),
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        alignSelf: "stretch",
      }}
    >
      <h3 style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: 0, marginBottom: "14px", color: "#ecf4ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>
        <BarChart2 size={22} color="#8b5cf6" />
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
          <div style={explanationBannerStyle || defaultExplanationBannerStyle}>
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
                border: "1px solid rgba(108, 96, 236, 0.28)",
                background: "rgba(14, 20, 46, 0.62)",
                padding: "10px 8px 6px",
              }}
            >
              <ResponsiveContainer width="100%" height={isMobile ? 220 : 250}>
              <BarChart data={limeData} layout="vertical" margin={{ top: 10, right: isMobile ? 8 : 20, left: isMobile ? 8 : 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
                <ReferenceLine x={0} stroke="rgba(160, 144, 236, 0.75)" />
                <XAxis type="number" domain={getSymmetricDomain(limeData)} tick={{ fill: "#b9c6ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} />
                <YAxis dataKey="feature_name" type="category" width={isMobile ? 98 : 140} tick={{ fill: "#d0d9f7", fontSize: isMobile ? 11 : 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} />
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
                border: "1px solid rgba(108, 96, 236, 0.28)",
                background: "rgba(14, 20, 46, 0.62)",
                padding: "10px 8px 6px",
              }}
            >
              <ResponsiveContainer width="100%" height={isMobile ? 220 : 250}>
              <BarChart data={shapData} layout="vertical" margin={{ top: 10, right: isMobile ? 8 : 20, left: isMobile ? 8 : 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
                <ReferenceLine x={0} stroke="rgba(160, 144, 236, 0.75)" />
                <XAxis type="number" domain={getSymmetricDomain(shapData)} tick={{ fill: "#b9c6ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} />
                <YAxis dataKey="feature_name" type="category" width={isMobile ? 98 : 140} tick={{ fill: "#d0d9f7", fontSize: isMobile ? 11 : 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} />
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