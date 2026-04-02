import React from "react";
import StatusBadge from "./StatusBadge";

export default function AlertTable({
  rows,
  onExplain,
  tableHeaderStyle,
  tableCellStyle,
  primarySmallButtonStyle,
  isMobile,
}) {
  return (
    <div
      style={{
        maxHeight: "620px",
        overflowY: "auto",
        overflowX: isMobile ? "auto" : "hidden",
        borderRadius: "12px",
        border: "1px solid rgba(108, 96, 236, 0.3)",
        background: "rgba(14, 20, 46, 0.8)",
        boxShadow: "inset 0 1px 0 rgba(168, 152, 255, 0.1), 0 10px 24px rgba(2, 7, 24, 0.28)",
      }}
    >
      <table style={{ width: "100%", minWidth: isMobile ? "720px" : "100%", borderCollapse: "collapse", fontSize: "14px", tableLayout: "fixed" }}>
        <thead>
          <tr style={{ background: "transparent" }}>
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
                      ? "rgba(88, 20, 34, 0.46)"
                      : row.predicted_label_name === "suspicious"
                      ? "rgba(84, 55, 12, 0.42)"
                      : "rgba(8, 58, 69, 0.4)",
                  borderBottom: "1px solid rgba(106, 94, 232, 0.18)",
                  boxShadow:
                    row.predicted_label_name === "attack"
                      ? "inset 3px 0 0 #ff5a72"
                      : row.predicted_label_name === "suspicious"
                        ? "inset 3px 0 0 #ffb547"
                        : "inset 3px 0 0 #29d3c0",
                }}
              >
                <td style={{ ...tableCellStyle, whiteSpace: "nowrap" }}>#{row.window_id}</td>
                <td style={{ ...tableCellStyle, whiteSpace: "nowrap" }}>{row.last_row_id}</td>
                <td style={tableCellStyle}>
                  <StatusBadge label={row.predicted_label_name} />
                </td>
                <td style={{ ...tableCellStyle, whiteSpace: "nowrap" }}>{(confidence * 100).toFixed(1)}%</td>
                <td style={{ ...tableCellStyle, whiteSpace: "nowrap" }}>{row.alert_score.toFixed(3)}</td>
                <td style={{ ...tableCellStyle, whiteSpace: "nowrap" }}>
                  {row.predicted_label_name !== "normal" ? (
                    <button onClick={() => onExplain(row.window_id)} style={primarySmallButtonStyle}>
                      Explain
                    </button>
                  ) : (
                    <span style={{ color: "#8f9ec2" }}>—</span>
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
