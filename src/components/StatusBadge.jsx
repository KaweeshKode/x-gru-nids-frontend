import React from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";

export default function StatusBadge({ label }) {
  const normalized = String(label || "").toLowerCase();
  const isAttack = normalized === "attack";
  const isSuspicious = normalized === "suspicious";
  const color = isAttack ? "#b91c1c" : isSuspicious ? "#b45309" : "#166534";

  return (
    <span style={{ color, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "6px" }}>
      {isAttack ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
      {normalized || "unknown"}
    </span>
  );
}
