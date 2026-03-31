import React from "react";
import StatusBadge from "./StatusBadge";

export default function AlertTable({
  rows,
  onExplain,
  tableHeaderStyle,
  tableCellStyle,
  primarySmallButtonStyle,
}) {
  return (
    <div style={{ maxHeight: "620px", overflow: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
        <thead>
          <tr style={{ background: "#edf4ff" }}>
            <th style={tableHeaderStyle}>Window</th>
            <th style={tableHeaderStyle}>Last row</th>
            <th style={tableHeaderStyle}>Prediction</th>
            <th style={tableHeaderStyle}>Confidence</th>
            <th style={tableHeaderStyle}>Alert score</th>
            <th style={tableHeaderStyle}>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const confidence = Math.max(
              row.probability_normal,
              row.probability_suspicious,
              row.probability_attack
            );

            return (
              <tr
                key={row.window_id}
                style={{
                  background:
                    row.predicted_label_name === "attack"
                      ? "#fff3f3"
                      : row.predicted_label_name === "suspicious"
                      ? "#fff8eb"
                      : "white",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                <td style={tableCellStyle}>#{row.window_id}</td>
                <td style={tableCellStyle}>{row.last_row_id}</td>
                <td style={tableCellStyle}>
                  <StatusBadge label={row.predicted_label_name} />
                </td>
                <td style={tableCellStyle}>{(confidence * 100).toFixed(1)}%</td>
                <td style={tableCellStyle}>{row.alert_score.toFixed(3)}</td>
                <td style={tableCellStyle}>
                  {row.predicted_label_name !== "normal" ? (
                    <button onClick={() => onExplain(row.window_id)} style={primarySmallButtonStyle}>
                      Explain
                    </button>
                  ) : (
                    <span style={{ color: "#94a3b8" }}>—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
