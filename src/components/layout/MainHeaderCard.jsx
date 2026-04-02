import React from "react";
import { Activity } from "lucide-react";

export default function MainHeaderCard({ isMobile, showStickyBrand, modelInfo, cardStyle }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        marginBottom: !isMobile && showStickyBrand ? "0px" : "20px",
        flexWrap: "wrap",
        padding: !isMobile && showStickyBrand ? "0 18px" : "16px 18px",
        maxHeight: !isMobile && showStickyBrand ? "0px" : "220px",
        overflow: "hidden",
        borderRadius: "18px",
        border: "1px solid rgba(107, 95, 238, 0.34)",
        background:
          "linear-gradient(180deg, rgba(17, 25, 54, 0.9), rgba(14, 20, 46, 0.84))",
        boxShadow:
          "0 14px 34px rgba(2, 7, 24, 0.45), inset 0 1px 0 rgba(165, 149, 255, 0.12)",
        backdropFilter: "blur(8px)",
        opacity: !isMobile && showStickyBrand ? 0 : 1,
        transform: !isMobile && showStickyBrand ? "translateY(-20px)" : "translateY(0)",
        transition: "opacity 240ms ease, transform 240ms ease, max-height 260ms ease, margin-bottom 260ms ease, padding 260ms ease",
        pointerEvents: !isMobile && showStickyBrand ? "none" : "auto",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "14px",
            background:
              "linear-gradient(145deg, rgba(86, 75, 220, 0.78), rgba(22, 30, 62, 0.92))",
            border: "1px solid rgba(126, 106, 246, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow:
              "0 0 0 1px rgba(121, 103, 242, 0.26), 0 0 22px rgba(139, 92, 246, 0.24)",
          }}
        >
          <Activity size={28} color="#8b5cf6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, color: "#eaf3ff", letterSpacing: "0.2px", fontSize: isMobile ? "24px" : "30px", fontWeight: 700, lineHeight: 1.2 }}>
            X-GRU NIDS
          </h1>
          <p style={{ margin: "6px 0 0", color: "#9fb0d9", fontSize: "14px", lineHeight: 1.5 }}>
            Analyze uploaded traffic, SHAP/LIME explanations, and forensic evidence summaries.
          </p>
        </div>
      </div>

      <div
        style={{
          ...cardStyle,
          padding: "12px 16px",
          minWidth: isMobile ? "100%" : "240px",
          width: isMobile ? "100%" : "auto",
          border: "1px solid rgba(124, 103, 243, 0.46)",
          background:
            "linear-gradient(160deg, rgba(26, 33, 72, 0.93), rgba(16, 23, 51, 0.9))",
          boxShadow:
            "0 14px 30px rgba(2, 7, 24, 0.5), inset 0 1px 0 rgba(170, 152, 255, 0.15), 0 0 24px rgba(109, 93, 246, 0.2)",
        }}
      >
        <div style={{ color: "#9fb0d9", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Model status
        </div>
        <div style={{ fontWeight: 700, marginTop: "6px", color: "#eef5ff", fontSize: "14px", lineHeight: 1.4 }}>
          {modelInfo
            ? `Ready · ${modelInfo.feature_count} features · seq ${modelInfo.sequence_length}`
            : "Loading model info..."}
        </div>
      </div>
    </header>
  );
}
