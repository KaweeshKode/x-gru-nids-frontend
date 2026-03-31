import React from "react";
import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";

export default function StatusBadge({ label }) {
  const normalized = String(label || "").toLowerCase();
  const isAttack = normalized === "attack";
  const isSuspicious = normalized === "suspicious";
  const color = isAttack ? "#ff5a72" : isSuspicious ? "#ffb547" : "#29d3c0";
  const background = isAttack
    ? "rgba(95, 20, 35, 0.45)"
    : isSuspicious
      ? "rgba(87, 57, 10, 0.42)"
      : "rgba(10, 66, 76, 0.42)";
  const border = isAttack
    ? "1px solid rgba(255, 92, 116, 0.5)"
    : isSuspicious
      ? "1px solid rgba(255, 181, 71, 0.48)"
      : "1px solid rgba(41, 211, 192, 0.5)";

  return (
    <span
      style={{
        color,
        fontWeight: 700,
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        border,
        background,
        borderRadius: "999px",
        padding: "3px 10px",
        lineHeight: 1.2,
      }}
    >
      {isAttack ? (
        <ShieldAlert size={15} />
      ) : isSuspicious ? (
        <AlertTriangle size={15} />
      ) : (
        <ShieldCheck size={15} />
      )}
      {normalized || "unknown"}
    </span>
  );
}
