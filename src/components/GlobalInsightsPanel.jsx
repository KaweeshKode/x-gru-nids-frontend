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
  padding: "20px",
  borderRadius: "16px",
  border: "1px solid rgba(108, 96, 236, 0.36)",
  background: "linear-gradient(160deg, rgba(20, 29, 64, 0.9), rgba(14, 20, 46, 0.88))",
  boxShadow:
    "0 14px 32px rgba(2, 7, 24, 0.48), inset 0 1px 0 rgba(170, 154, 255, 0.1)",
};

function EmptyStateCard({ title, message }) {
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#ecf4ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>{title}</h3>
      <p style={{ color: "#9ab1d6", marginBottom: 0, fontSize: "14px", lineHeight: 1.5 }}>{message}</p>
    </div>
  );
}

export default function GlobalInsightsPanel({ summary, globalXai, isMobile }) {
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
      <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#ecf4ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>
        4. Overall important features in current upload
      </h3>

      {globalXai?.base_features?.length ? (
        <>
          <p style={{ color: "#9ab1d6", marginTop: "4px", marginBottom: "14px", fontSize: "14px", lineHeight: 1.5 }}>
            Global SHAP base features
          </p>

          <div
            style={{
              borderRadius: "12px",
              border: "1px solid rgba(108, 96, 236, 0.28)",
              background: "rgba(14, 20, 46, 0.62)",
              padding: "10px 8px 6px",
            }}
          >
            <ResponsiveContainer width="100%" height={isMobile ? 340 : 420}>
              <BarChart
                data={[...globalXai.base_features].reverse()}
                layout="vertical"
                margin={{ top: 10, right: isMobile ? 8 : 20, left: isMobile ? 8 : 20, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
                <XAxis type="number" tick={{ fill: "#b9c6ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} />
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
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} fill="#6d5df6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <p style={{ color: "#9ab1d6", fontSize: "14px", lineHeight: 1.5, marginBottom: 0 }}>
          Global SHAP base-feature output is not available yet.
        </p>
      )}
    </div>
  );
}