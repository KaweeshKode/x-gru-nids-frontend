import React, { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import "./App.css";

import UploadPanel from "./components/UploadPanel";
import SummaryCards from "./components/SummaryCards";
import AlertFilters from "./components/AlertFilters";
import AlertTable from "./components/AlertTable";
import ExplanationPanel from "./components/ExplanationPanel";
import GlobalInsightsPanel from "./components/GlobalInsightsPanel";
import XaiQualityPanel from "./components/XaiQualityPanel";
import ForensicReportsPanel from "./components/ForensicReportsPanel";

import {
  getModelInfo,
  uploadTrafficCsv,
  explainAlert,
  getGlobalSummary,
  getXaiQualitySummary,
  getForensicSummary,
  getForensicCases,
} from "./services/api";

const cardStyle = {
  padding: "20px",
  borderRadius: "16px",
  border: "1px solid rgba(70, 123, 224, 0.35)",
  background: "rgba(12, 27, 60, 0.84)",
  boxShadow:
    "0 14px 34px rgba(2, 7, 24, 0.45), inset 0 1px 0 rgba(123, 181, 255, 0.08)",
  backdropFilter: "blur(10px)",
  color: "#e8f1ff",
};

const summaryCardStyle = {
  ...cardStyle,
  minWidth: "180px",
  flex: 1,
};

const tabButtonBase = {
  border: "1px solid rgba(72, 126, 230, 0.38)",
  borderRadius: "10px",
  padding: "10px 16px",
  background: "rgba(10, 23, 52, 0.82)",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "13px",
  letterSpacing: "0.2px",
  color: "#c9ddff",
  boxShadow: "inset 0 1px 0 rgba(120, 173, 255, 0.12)",
  transition: "all 160ms ease",
};

const severityOrder = { attack: 0, suspicious: 1, normal: 2 };

function App() {
  const [activeTab, setActiveTab] = useState("triage");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [selectedWindowId, setSelectedWindowId] = useState(null);
  const [xaiData, setXaiData] = useState(null);
  const [explaining, setExplaining] = useState(false);

  const [modelInfo, setModelInfo] = useState(null);
  const [globalXai, setGlobalXai] = useState({
    flat_features: [],
    base_features: [],
  });
  const [xaiQuality, setXaiQuality] = useState(null);
  const [forensicSummary, setForensicSummary] = useState(null);
  const [forensicCases, setForensicCases] = useState([]);

  const [labelFilter, setLabelFilter] = useState("suspicious_attack");
  const [searchText, setSearchText] = useState("");
  const [minAlertScore, setMinAlertScore] = useState(0);
  const [sortMode, setSortMode] = useState("severity");

  useEffect(() => {
    loadModel();
  }, []);

  const loadModel = async () => {
    try {
      const response = await getModelInfo();
      setModelInfo(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadCurrentAnalysisDashboardData = async () => {
    try {
      const [globalRes, qualityRes, forensicSummaryRes, forensicCasesRes] =
        await Promise.allSettled([
          getGlobalSummary(),
          getXaiQualitySummary(),
          getForensicSummary(),
          getForensicCases(25),
        ]);

      setGlobalXai(
        globalRes.status === "fulfilled"
          ? globalRes.value.data
          : { flat_features: [], base_features: [] },
      );
      setXaiQuality(
        qualityRes.status === "fulfilled" ? qualityRes.value.data : null,
      );
      setForensicSummary(
        forensicSummaryRes.status === "fulfilled"
          ? forensicSummaryRes.value.data
          : null,
      );
      setForensicCases(
        forensicCasesRes.status === "fulfilled"
          ? forensicCasesRes.value.data.cases || []
          : [],
      );
    } catch (err) {
      console.error(err);
    }
  };

  const filteredResults = useMemo(() => {
    let working = [...results];

    if (labelFilter === "suspicious_attack") {
      working = working.filter((row) => row.predicted_label_name !== "normal");
    } else if (labelFilter !== "all") {
      working = working.filter(
        (row) => row.predicted_label_name === labelFilter,
      );
    }

    if (searchText.trim()) {
      const term = searchText.trim().toLowerCase();
      working = working.filter(
        (row) =>
          String(row.window_id).includes(term) ||
          String(row.last_row_id).includes(term) ||
          String(row.predicted_label_name).toLowerCase().includes(term),
      );
    }

    working = working.filter((row) => row.alert_score >= minAlertScore);

    working.sort((a, b) => {
      if (sortMode === "attack_prob") {
        return b.probability_attack - a.probability_attack;
      }
      if (sortMode === "alert_score") {
        return b.alert_score - a.alert_score;
      }
      const severityDiff =
        severityOrder[a.predicted_label_name] -
        severityOrder[b.predicted_label_name];
      if (severityDiff !== 0) {
        return severityDiff;
      }
      return b.alert_score - a.alert_score;
    });

    return working;
  }, [results, labelFilter, searchText, minAlertScore, sortMode]);

  const handleUpload = async () => {
    if (!file) {
      setError("Please choose a CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setXaiData(null);
    setSelectedWindowId(null);
    setGlobalXai({ flat_features: [], base_features: [] });
    setXaiQuality(null);
    setForensicSummary(null);
    setForensicCases([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await uploadTrafficCsv(formData);
      setSummary(response.data.summary);
      setResults(response.data.results);
      setActiveTab("triage");
      await loadCurrentAnalysisDashboardData();
    } catch (uploadError) {
      console.error(uploadError);
      const message =
        uploadError?.response?.data?.detail ||
        "Traffic analysis failed. Check the backend and uploaded CSV format.";
      setError(message);
      setSummary(null);
      setResults([]);
      setGlobalXai({ flat_features: [], base_features: [] });
      setXaiQuality(null);
      setForensicSummary(null);
      setForensicCases([]);
    } finally {
      setLoading(false);
    }
  };

  const handleExplain = async (windowId) => {
    setExplaining(true);
    setSelectedWindowId(windowId);
    setXaiData(null);
    setError("");

    try {
      const response = await explainAlert(windowId);
      setXaiData(response.data);
      setActiveTab("triage");
    } catch (explainError) {
      console.error(explainError);
      const message =
        explainError?.response?.data?.detail ||
        "Explanation could not be generated for that window.";
      setError(message);
    } finally {
      setExplaining(false);
    }
  };

  const overviewChartData = [
    { label: "Normal", value: summary?.label_counts?.normal || 0 },
    { label: "Suspicious", value: summary?.label_counts?.suspicious || 0 },
    { label: "Attack", value: summary?.label_counts?.attack || 0 },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 520px at 90% -10%, rgba(18, 121, 250, 0.16), transparent 60%), radial-gradient(760px 420px at 8% 0%, rgba(40, 217, 255, 0.1), transparent 55%), linear-gradient(165deg, #050b1f 0%, #0a1433 45%, #070f27 100%)",
        color: "#e8f1ff",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "28px 24px 32px" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "20px",
            flexWrap: "wrap",
            padding: "16px 18px",
            borderRadius: "18px",
            border: "1px solid rgba(69, 122, 230, 0.36)",
            background:
              "linear-gradient(180deg, rgba(10, 24, 55, 0.88), rgba(9, 20, 45, 0.82))",
            boxShadow:
              "0 14px 34px rgba(2, 7, 24, 0.45), inset 0 1px 0 rgba(124, 179, 255, 0.1)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background:
                  "linear-gradient(145deg, rgba(18, 57, 125, 0.8), rgba(10, 25, 56, 0.9))",
                border: "1px solid rgba(63, 124, 235, 0.48)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 0 0 1px rgba(43, 151, 255, 0.2), 0 0 20px rgba(39, 209, 255, 0.26)",
              }}
            >
              <Activity size={28} color="#27d3ff" />
            </div>
            <div>
              <h1 style={{ margin: 0, color: "#eaf3ff", letterSpacing: "0.2px", fontSize: "30px", fontWeight: 700 }}>
                X-GRU SOC Analyst Dashboard
              </h1>
              <p style={{ margin: "6px 0 0", color: "#9ab1d6", fontSize: "14px", lineHeight: 1.5 }}>
                Triage suspicious traffic, inspect SHAP/LIME reasons, and review
                forensic trust indicators.
              </p>
            </div>
          </div>

          <div
            style={{
              ...cardStyle,
              padding: "12px 16px",
              minWidth: "240px",
              border: "1px solid rgba(70, 143, 255, 0.45)",
              background:
                "linear-gradient(160deg, rgba(12, 34, 74, 0.92), rgba(9, 22, 50, 0.9))",
              boxShadow:
                "0 14px 30px rgba(2, 7, 24, 0.5), inset 0 1px 0 rgba(125, 184, 255, 0.13), 0 0 26px rgba(39, 149, 255, 0.16)",
            }}
          >
            <div style={{ color: "#9ab1d6", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Model status
            </div>
            <div style={{ fontWeight: 700, marginTop: "6px", color: "#eef5ff", fontSize: "14px", lineHeight: 1.4 }}>
              {modelInfo
                ? `Ready · ${modelInfo.feature_count} features · seq ${modelInfo.sequence_length}`
                : "Loading model info..."}
            </div>
          </div>
        </header>

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginBottom: "20px",
            padding: "8px",
            borderRadius: "14px",
            border: "1px solid rgba(67, 118, 218, 0.3)",
            background: "rgba(8, 19, 45, 0.68)",
            boxShadow: "inset 0 1px 0 rgba(120, 178, 255, 0.08)",
          }}
        >
          {[
            ["triage", "Upload & Triage"],
            ["trust", "XAI Quality"],
            ["forensic", "Forensic Cases"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                ...tabButtonBase,
                background:
                  activeTab === key
                    ? "linear-gradient(135deg, #28b4ff, #27e2ff)"
                    : "rgba(10, 23, 52, 0.82)",
                color: activeTab === key ? "#02132f" : "#c9ddff",
                borderColor:
                  activeTab === key
                    ? "rgba(96, 224, 255, 0.92)"
                    : "rgba(72, 126, 230, 0.38)",
                boxShadow:
                  activeTab === key
                    ? "0 0 0 1px rgba(71, 206, 255, 0.52), 0 0 24px rgba(35, 188, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.22)"
                    : "inset 0 1px 0 rgba(120, 173, 255, 0.12)",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div
            style={{
              marginBottom: "14px",
              padding: "12px",
              background: "rgba(77, 20, 30, 0.45)",
              border: "1px solid rgba(255, 99, 123, 0.48)",
              borderRadius: "10px",
              color: "#ffd0d8",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {activeTab === "triage" && (
          <>
            <UploadPanel
              cardStyle={cardStyle}
              file={file}
              onFileChange={setFile}
              onUpload={handleUpload}
              loading={loading}
            />

            {summary && (
              <>
                <SummaryCards
                  summaryCardStyle={summaryCardStyle}
                  summary={summary}
                />

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.2fr 0.8fr",
                    gap: "20px",
                    marginBottom: "20px",
                  }}
                >
                  <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, marginBottom: "14px", color: "#eaf3ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>
                      2. Alert triage
                    </h3>

                    <AlertFilters
                      labelFilter={labelFilter}
                      setLabelFilter={setLabelFilter}
                      searchText={searchText}
                      setSearchText={setSearchText}
                      minAlertScore={minAlertScore}
                      setMinAlertScore={setMinAlertScore}
                      sortMode={sortMode}
                      setSortMode={setSortMode}
                      filterBlockStyle={filterBlockStyle}
                      plainInputStyle={plainInputStyle}
                      plainSelectStyle={plainSelectStyle}
                    />

                    <AlertTable
                      rows={filteredResults}
                      onExplain={handleExplain}
                      tableHeaderStyle={tableHeaderStyle}
                      tableCellStyle={tableCellStyle}
                      primarySmallButtonStyle={primarySmallButtonStyle}
                    />
                  </div>

                  <ExplanationPanel
                    cardStyle={cardStyle}
                    xaiData={xaiData}
                    selectedWindowId={selectedWindowId}
                    explaining={explaining}
                    explanationBannerStyle={explanationBannerStyle}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <GlobalInsightsPanel
                    summary={summary}
                    globalXai={globalXai}
                  />
                </div>

                <div style={cardStyle}>
                  <h3 style={{ marginTop: 0, marginBottom: "14px", color: "#eaf3ff", fontSize: "18px", fontWeight: 600, letterSpacing: "0.3px" }}>
                    5. Current upload overview
                  </h3>
                  <div
                    style={{
                      height: "260px",
                      borderRadius: "12px",
                      border: "1px solid rgba(67, 129, 238, 0.34)",
                      background:
                        "linear-gradient(165deg, rgba(9, 24, 54, 0.86), rgba(8, 19, 44, 0.82))",
                      padding: "12px 10px 6px",
                      boxShadow:
                        "inset 0 1px 0 rgba(123, 183, 255, 0.08), 0 10px 24px rgba(2, 7, 24, 0.35)",
                    }}
                  >
                    <GlobalOverviewChart overviewChartData={overviewChartData} />
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "trust" && (
          <XaiQualityPanel
            summary={summary}
            xaiQuality={xaiQuality}
            cardStyle={cardStyle}
            summaryCardStyle={summaryCardStyle}
            explanationBannerStyle={explanationBannerStyle}
            formatMetric={formatMetric}
          />
        )}

        {activeTab === "forensic" && (
          <ForensicReportsPanel
            summary={summary}
            forensicSummary={forensicSummary}
            forensicCases={forensicCases}
            summaryCardStyle={summaryCardStyle}
            cardStyle={cardStyle}
            tagStyle={tagStyle}
            forensicCaseStyle={forensicCaseStyle}
            formatMetric={formatMetric}
          />
        )}
      </div>
    </div>
  );
}

function GlobalOverviewChart({ overviewChartData }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={overviewChartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(111, 153, 231, 0.22)" />
        <XAxis dataKey="label" tick={{ fill: "#b8c9e7", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.32)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
        <YAxis tick={{ fill: "#b8c9e7", fontSize: 12 }} axisLine={{ stroke: "rgba(111, 153, 231, 0.32)" }} tickLine={{ stroke: "rgba(111, 153, 231, 0.3)" }} />
        <Tooltip
          cursor={{ fill: "rgba(90, 140, 220, 0.12)" }}
          contentStyle={{
            background: "rgba(9, 18, 40, 0.96)",
            border: "1px solid rgba(105, 151, 231, 0.35)",
            borderRadius: "10px",
            color: "#e2e8f0",
            boxShadow: "0 10px 28px rgba(2, 7, 24, 0.45)",
          }}
          labelStyle={{ color: "#c6d6f2", fontWeight: 600 }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#27d3ff" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function formatMetric(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number(value).toFixed(3);
}

const tableHeaderStyle = {
  padding: "12px 14px",
  textAlign: "left",
  position: "sticky",
  top: 0,
  zIndex: 1,
  color: "#dbe9ff",
  fontSize: "12px",
  letterSpacing: "0.45px",
  textTransform: "uppercase",
  fontWeight: 600,
  background: "linear-gradient(180deg, rgba(17, 39, 83, 0.96), rgba(12, 29, 64, 0.95))",
  borderBottom: "1px solid rgba(73, 131, 236, 0.28)",
};

const tableCellStyle = {
  padding: "11px 14px",
  verticalAlign: "middle",
  color: "#d8e6ff",
  fontSize: "13px",
  lineHeight: 1.45,
  borderBottom: "1px solid rgba(69, 116, 200, 0.2)",
};

const filterBlockStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  border: "1px solid rgba(72, 126, 230, 0.42)",
  background: "rgba(8, 20, 48, 0.9)",
  borderRadius: "10px",
  padding: "9px 12px",
  color: "#c8dbff",
  minHeight: "40px",
};

const plainInputStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#e8f1ff",
  fontSize: "13px",
  lineHeight: 1.4,
};

const plainSelectStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#e8f1ff",
  fontSize: "13px",
  lineHeight: 1.4,
};

const primarySmallButtonStyle = {
  padding: "7px 12px",
  border: "1px solid rgba(70, 131, 242, 0.46)",
  borderRadius: "10px",
  background: "linear-gradient(135deg, #1294ff, #1fd8ff)",
  color: "#031733",
  fontWeight: 700,
  fontSize: "12px",
  letterSpacing: "0.35px",
  cursor: "pointer",
  boxShadow: "0 0 18px rgba(39, 211, 255, 0.28)",
};

const explanationBannerStyle = {
  padding: "12px 14px",
  background: "rgba(55, 37, 9, 0.45)",
  border: "1px solid rgba(255, 181, 71, 0.48)",
  borderRadius: "12px",
  marginBottom: "18px",
  color: "#ffdca1",
  lineHeight: 1.5,
};

const tagStyle = {
  padding: "7px 12px",
  borderRadius: "999px",
  background: "rgba(10, 34, 78, 0.72)",
  border: "1px solid rgba(73, 140, 242, 0.45)",
  color: "#b8ddff",
  fontSize: "13px",
  lineHeight: 1.3,
};

const forensicCaseStyle = (label) => ({
  border:
    label === "attack"
      ? "1px solid rgba(255, 93, 117, 0.5)"
      : label === "suspicious"
        ? "1px solid rgba(255, 181, 71, 0.45)"
        : "1px solid rgba(41, 211, 192, 0.45)",
  background:
    label === "attack"
      ? "rgba(76, 18, 31, 0.5)"
      : label === "suspicious"
        ? "rgba(70, 43, 8, 0.46)"
        : "rgba(7, 60, 70, 0.42)",
  borderRadius: "12px",
  padding: "16px",
  marginBottom: "12px",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 22px rgba(2, 7, 24, 0.28)",
});

export default App;