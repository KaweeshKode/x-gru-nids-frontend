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

export default function GlobalOverviewChart({ overviewChartData }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={overviewChartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
        <XAxis dataKey="label" tick={{ fill: "#bfc7ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.28)" }} />
        <YAxis tick={{ fill: "#bfc7ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.28)" }} />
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
  );
}
