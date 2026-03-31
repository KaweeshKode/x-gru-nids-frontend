import React from "react";
import { Upload } from "lucide-react";

export default function UploadPanel({ cardStyle, file, onFileChange, onUpload, loading }) {
  return (
    <div style={{ ...cardStyle, marginBottom: "20px", background: "#f8fbff" }}>
      <h3 style={{ marginTop: 0, color: "#22365d" }}>1. Upload traffic CSV</h3>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <input type="file" accept=".csv" onChange={(e) => onFileChange(e.target.files?.[0] || null)} />
        <button
          onClick={onUpload}
          disabled={loading}
          style={{
            padding: "10px 18px",
            border: "none",
            borderRadius: "10px",
            background: "#0b63ce",
            color: "white",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: 600,
          }}
        >
          <Upload size={18} />
          {loading ? "Analyzing..." : "Run analysis"}
        </button>
        {file && <span style={{ color: "#52637a" }}>Selected file: {file.name}</span>}
      </div>
    </div>
  );
}
