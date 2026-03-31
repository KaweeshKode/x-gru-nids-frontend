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

const cardStyle = {
  padding: "18px",
  borderRadius: "16px",
  border: "1px solid rgba(67, 129, 238, 0.36)",
  background: "linear-gradient(160deg, rgba(11, 28, 63, 0.9), rgba(8, 19, 44, 0.88))",
  boxShadow:
    "0 14px 32px rgba(2, 7, 24, 0.48), inset 0 1px 0 rgba(127, 185, 255, 0.1)",
};

function EmptyStateCard({ title, message }) {
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0, color: "#ecf4ff" }}>{title}</h3>
      <p style={{ color: "#9ab1d6", marginBottom: 0 }}>{message}</p>
    </div>
  );
}

export default function GlobalInsightsPanel({ summary, globalXai }) {
  if (!summary) {
    return (
      <EmptyStateCard
        title="4. Overall important features in current upload"
        message="Upload a CSV to generate global feature importance for the current analysis."
      />
    );
  }

  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0, color: "#ecf4ff" }}>
        4. Overall important features in current upload
      </h3>

      {globalXai?.base_features?.length ? (
        <>
          <p style={{ color: "#9ab1d6", marginTop: "4px", marginBottom: "14px" }}>
            Global SHAP base features
          </p>

          <ResponsiveContainer width="100%" height={420}>
            <BarChart
              data={[...globalXai.base_features].reverse()}
              layout="vertical"
              margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(111, 153, 231, 0.2)" />
              <XAxis type="number" tick={{ fill: "#adc2e4", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
              <YAxis dataKey="feature_name" type="category" width={140} tick={{ fill: "#c8daf6", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
              <Tooltip />
              <Bar dataKey="score" radius={[0, 6, 6, 0]} fill="#2bcfff" />
            </BarChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p style={{ color: "#9ab1d6" }}>
          Global SHAP base-feature output is not available yet.
        </p>
      )}
    </div>
  );
}