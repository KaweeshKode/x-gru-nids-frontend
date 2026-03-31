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
  padding: "18px",
  borderRadius: "16px",
  border: "1px solid #d9e2ef",
  background: "#ffffff",
  boxShadow: "0 6px 18px rgba(12, 38, 84, 0.08)",
};

const summaryCardStyle = {
  ...cardStyle,
  minWidth: "170px",
  flex: 1,
};

const tabButtonBase = {
  border: "1px solid #d9e2ef",
  borderRadius: "10px",
  padding: "10px 14px",
  background: "white",
  cursor: "pointer",
  fontWeight: 600,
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
        background: "#f4f7fb",
        color: "#1f2937",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "24px" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "22px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "#e8f1ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Activity size={28} color="#0b63ce" />
            </div>
            <div>
              <h1 style={{ margin: 0, color: "#0f1c3f" }}>
                X-GRU SOC Analyst Dashboard
              </h1>
              <p style={{ margin: "4px 0 0", color: "#52637a" }}>
                Triage suspicious traffic, inspect SHAP/LIME reasons, and review
                forensic trust indicators.
              </p>
            </div>
          </div>

          <div
            style={{ ...cardStyle, padding: "12px 16px", minWidth: "240px" }}
          >
            <div style={{ color: "#64748b", fontSize: "13px" }}>
              Model status
            </div>
            <div style={{ fontWeight: 700, marginTop: "4px" }}>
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
            marginBottom: "18px",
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
                background: activeTab === key ? "#0b63ce" : "white",
                color: activeTab === key ? "white" : "#1f2937",
                borderColor: activeTab === key ? "#0b63ce" : "#d9e2ef",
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
              background: "#fff1f1",
              border: "1px solid #f1c4c4",
              borderRadius: "10px",
              color: "#8b1e1e",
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
                    <h3 style={{ marginTop: 0, color: "#22365d" }}>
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
                  <h3 style={{ marginTop: 0, color: "#22365d" }}>
                    5. Current upload overview
                  </h3>
                  <div style={{ height: "260px" }}>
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
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="label" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function formatMetric(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number(value).toFixed(3);
}

const tableHeaderStyle = {
  padding: "12px",
  textAlign: "left",
  position: "sticky",
  top: 0,
  zIndex: 1,
};

const tableCellStyle = {
  padding: "10px 12px",
  verticalAlign: "middle",
};

const filterBlockStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "1px solid #d9e2ef",
  background: "#fff",
  borderRadius: "10px",
  padding: "8px 10px",
};

const plainInputStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
};

const plainSelectStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
};

const primarySmallButtonStyle = {
  padding: "6px 12px",
  border: "none",
  borderRadius: "8px",
  background: "#0b63ce",
  color: "white",
  cursor: "pointer",
};

const explanationBannerStyle = {
  padding: "12px",
  background: "#fff8e8",
  border: "1px solid #f0deb4",
  borderRadius: "10px",
  marginBottom: "18px",
};

const tagStyle = {
  padding: "6px 10px",
  borderRadius: "999px",
  background: "#eef5ff",
  border: "1px solid #d8e6ff",
  color: "#214a8f",
  fontSize: "13px",
};

const forensicCaseStyle = (label) => ({
  border: "1px solid #e5e7eb",
  background: label === "attack" ? "#fff4f4" : "#fff9ef",
  borderRadius: "12px",
  padding: "14px",
  marginBottom: "12px",
});

export default App;