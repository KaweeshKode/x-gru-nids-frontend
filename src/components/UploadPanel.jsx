import React from "react";
import { Upload } from "lucide-react";

export default function UploadPanel({ cardStyle, file, onFileChange, onUpload, loading, isMobile }) {
  return (
    <div
      style={{
        ...cardStyle,
        marginBottom: "20px",
        background: "linear-gradient(165deg, rgba(20, 29, 64, 0.92), rgba(14, 20, 46, 0.9))",
        border: "1px solid rgba(114, 98, 236, 0.42)",
        boxShadow:
          "0 14px 34px rgba(2, 7, 24, 0.5), inset 0 1px 0 rgba(170, 154, 255, 0.13), 0 0 22px rgba(109, 93, 246, 0.18)",
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: "14px", color: "#ecf4ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>1. Upload traffic CSV</h3>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          style={{
            padding: "10px 12px",
            borderRadius: "10px",
            border: "1px solid rgba(113, 97, 234, 0.44)",
            background: "rgba(16, 24, 52, 0.84)",
            color: "#d9e1ff",
            fontSize: "13px",
            minHeight: "40px",
            minWidth: isMobile ? "100%" : "260px",
            width: isMobile ? "100%" : "auto",
            flex: isMobile ? "1 1 100%" : "1 1 320px",
            boxSizing: "border-box",
          }}
        />
        <button
          onClick={onUpload}
          disabled={loading}
          style={{
            padding: "10px 18px",
            border: "1px solid rgba(136, 119, 255, 0.72)",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #6d5df6, #5b4df0 72%, #2dd4ff)",
            color: "#f3efff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            fontWeight: 700,
            fontSize: "13px",
            letterSpacing: "0.3px",
            boxShadow: "0 0 22px rgba(109, 93, 246, 0.34)",
            minHeight: "40px",
            width: isMobile ? "100%" : "auto",
            flex: isMobile ? "1 1 100%" : "0 0 auto",
          }}
        >
          <Upload size={18} />
          {loading ? "Analyzing..." : "Run analysis"}
        </button>
        {file && (
          <span
            style={{
              color: "#a6bfdf",
              fontSize: "13px",
              lineHeight: 1.4,
              width: "100%",
              overflowWrap: "anywhere",
            }}
          >
            Selected file: {file.name}
          </span>
        )}
      </div>
    </div>
  );
}
