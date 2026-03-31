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
  border: "1px solid #d9e2ef",
  background: "#ffffff",
  boxShadow: "0 6px 18px rgba(12, 38, 84, 0.08)",
};

function EmptyStateCard({ title, message }) {
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0, color: "#22365d" }}>{title}</h3>
      <p style={{ color: "#64748b", marginBottom: 0 }}>{message}</p>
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
      <h3 style={{ marginTop: 0, color: "#22365d" }}>
        4. Overall important features in current upload
      </h3>

      {globalXai?.base_features?.length ? (
        <>
          <p style={{ color: "#64748b", marginTop: "4px", marginBottom: "14px" }}>
            Global SHAP base features
          </p>

          <ResponsiveContainer width="100%" height={420}>
            <BarChart
              data={[...globalXai.base_features].reverse()}
              layout="vertical"
              margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="feature_name" type="category" width={140} />
              <Tooltip />
              <Bar dataKey="score" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p style={{ color: "#64748b" }}>
          Global SHAP base-feature output is not available yet.
        </p>
      )}
    </div>
  );
}