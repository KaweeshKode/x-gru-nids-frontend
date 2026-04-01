import React from "react";
import { Upload } from "lucide-react";

export default function UploadPanel({ cardStyle, file, onFileChange, onUpload, loading }) {
  return (
    <div
      style={{
        ...cardStyle,
        marginBottom: "20px",
        background: "linear-gradient(165deg, rgba(10, 28, 62, 0.92), rgba(8, 20, 46, 0.88))",
        border: "1px solid rgba(70, 133, 242, 0.42)",
        boxShadow:
          "0 14px 34px rgba(2, 7, 24, 0.5), inset 0 1px 0 rgba(119, 174, 255, 0.12), 0 0 24px rgba(37, 145, 255, 0.14)",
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
            border: "1px solid rgba(79, 139, 246, 0.44)",
            background: "rgba(9, 22, 50, 0.8)",
            color: "#d7e7ff",
            fontSize: "13px",
            minHeight: "40px",
          }}
        />
        <button
          onClick={onUpload}
          disabled={loading}
          style={{
            padding: "10px 18px",
            border: "1px solid rgba(93, 227, 255, 0.72)",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #1da7ff, #2ee2ff)",
            color: "#031a3a",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: 700,
            fontSize: "13px",
            letterSpacing: "0.3px",
            boxShadow: "0 0 20px rgba(40, 212, 255, 0.28)",
          }}
        >
          <Upload size={18} />
          {loading ? "Analyzing..." : "Run analysis"}
        </button>
        {file && <span style={{ color: "#a6bfdf", fontSize: "13px", lineHeight: 1.4 }}>Selected file: {file.name}</span>}
      </div>
    </div>
  );
}
