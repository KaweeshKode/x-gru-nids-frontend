import React, { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Upload, BarChart3, FileSearch } from "lucide-react";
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
  border: "1px solid rgba(114, 96, 244, 0.34)",
  background: "rgba(18, 24, 55, 0.88)",
  boxShadow:
    "0 14px 34px rgba(2, 7, 24, 0.45), inset 0 1px 0 rgba(162, 148, 255, 0.1)",
  backdropFilter: "blur(10px)",
  color: "#eaf2ff",
};

const summaryCardStyle = {
  ...cardStyle,
  minWidth: "180px",
  flex: 1,
};

const sidebarNavItemBase = {
  border: "1px solid rgba(108, 94, 236, 0.38)",
  borderRadius: "10px",
  padding: "10px 12px",
  background: "rgba(17, 25, 54, 0.86)",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "13px",
  letterSpacing: "0.25px",
  color: "#d5dcff",
  boxShadow: "inset 0 1px 0 rgba(164, 150, 255, 0.14)",
  transition: "all 160ms ease",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  width: "100%",
  textAlign: "left",
};

const stickyBrandStyle = {
  padding: "12px 14px",
  borderRadius: "12px",
  border: "1px solid rgba(108, 96, 236, 0.34)",
  borderRight: "1px solid rgba(132, 115, 246, 0.38)",
  background: "linear-gradient(180deg, rgba(16, 23, 51, 0.96), rgba(13, 19, 43, 0.94))",
  boxShadow: "0 12px 28px rgba(2, 7, 24, 0.42), inset 0 1px 0 rgba(170, 154, 255, 0.12)",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  marginBottom: "12px",
  transition: "all 180ms ease-out",
};

const stickyBrandIconStyle = {
  width: "40px",
  height: "40px",
  borderRadius: "10px",
  background: "linear-gradient(145deg, rgba(86, 75, 220, 0.78), rgba(22, 30, 62, 0.92))",
  border: "1px solid rgba(126, 106, 246, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  boxShadow: "0 0 0 1px rgba(121, 103, 242, 0.26), 0 0 22px rgba(139, 92, 246, 0.24)",
};

const stickyBrandTextStyle = {
  fontSize: "14px",
  fontWeight: 700,
  color: "#eaf2ff",
  letterSpacing: "0.2px",
  lineHeight: 1.2,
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

  const [showStickyBrand, setShowStickyBrand] = useState(false);

  useEffect(() => {
    loadModel();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollThreshold = 280;
      if (window.scrollY > scrollThreshold) {
        setShowStickyBrand(true);
      } else {
        setShowStickyBrand(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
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

  const tabItems = [
    ["triage", "Upload & Analyze", Upload],
    ["trust", "XAI Quality", BarChart3],
    ["forensic", "Forensic Cases", FileSearch],
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(720px 320px at 50% -8%, rgba(109, 93, 246, 0.1), transparent 62%), linear-gradient(165deg, #060816 0%, #0a122b 52%, #0b1430 100%)",
        color: "#eaf2ff",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "28px 24px 32px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "20px",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              flex: "0 0 244px",
              alignSelf: "stretch",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {showStickyBrand && (
              <div
                style={{
                  ...stickyBrandStyle,
                  position: "sticky",
                  top: "24px",
                  marginTop: "10px",
                  opacity: showStickyBrand ? 1 : 0,
                  transform: showStickyBrand ? "translateY(0)" : "translateY(-8px)",
                }}
              >
                <div style={stickyBrandIconStyle}>
                  <Activity size={20} color="#8b5cf6" />
                </div>
                <div style={stickyBrandTextStyle}>X-GRU NIDS</div>
              </div>
            )}

            <aside
              style={{
                flex: "0 0 auto",
                position: "sticky",
                top: showStickyBrand ? "calc(24px + 85px)" : "24px",
                padding: "14px",
                borderRadius: "16px",
                border: "1px solid rgba(108, 96, 236, 0.34)",
                borderRight: "1px solid rgba(132, 115, 246, 0.38)",
                background: "linear-gradient(180deg, rgba(16, 23, 51, 0.96), rgba(13, 19, 43, 0.94))",
                boxShadow: "0 12px 28px rgba(2, 7, 24, 0.42), inset 0 1px 0 rgba(170, 154, 255, 0.12)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {tabItems.map(([key, label, Icon]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    style={{
                      ...sidebarNavItemBase,
                      background:
                        activeTab === key
                          ? "linear-gradient(135deg, rgba(109, 93, 246, 0.24), rgba(124, 58, 237, 0.18))"
                          : "rgba(17, 25, 54, 0.82)",
                      color: activeTab === key ? "#ece6ff" : "#d5dcff",
                      borderColor:
                        activeTab === key
                          ? "rgba(160, 141, 252, 0.7)"
                          : "rgba(108, 94, 236, 0.36)",
                      boxShadow:
                        activeTab === key
                          ? "0 0 0 1px rgba(147, 129, 248, 0.24), 0 6px 16px rgba(39, 25, 90, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16)"
                          : "inset 0 1px 0 rgba(164, 150, 255, 0.12)",
                    }}
                  >
                    {React.createElement(Icon, {
                      size: 16,
                      color: activeTab === key ? "#e7deff" : "#9fb0d9",
                    })}
                    {label}
                  </button>
                ))}
              </div>
            </aside>
          </div>

          <div style={{ flex: "1 1 920px", minWidth: 0 }}>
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
                border: "1px solid rgba(107, 95, 238, 0.34)",
                background:
                  "linear-gradient(180deg, rgba(17, 25, 54, 0.9), rgba(14, 20, 46, 0.84))",
                boxShadow:
                  "0 14px 34px rgba(2, 7, 24, 0.45), inset 0 1px 0 rgba(165, 149, 255, 0.12)",
                backdropFilter: "blur(8px)",
                opacity: showStickyBrand ? 0 : 1,
                transform: showStickyBrand ? "translateY(-20px)" : "translateY(0)",
                transition: "opacity 240ms ease, transform 240ms ease",
                pointerEvents: showStickyBrand ? "none" : "auto",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
                <div>
                  <h1 style={{ margin: 0, color: "#eaf3ff", letterSpacing: "0.2px", fontSize: "30px", fontWeight: 700 }}>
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
                  minWidth: "240px",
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
                      2. Alert review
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
                      border: "1px solid rgba(108, 96, 236, 0.34)",
                      background:
                        "linear-gradient(165deg, rgba(17, 25, 54, 0.9), rgba(14, 20, 46, 0.84))",
                      padding: "12px 10px 6px",
                      boxShadow:
                        "inset 0 1px 0 rgba(165, 149, 255, 0.1), 0 10px 24px rgba(2, 7, 24, 0.35)",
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
      </div>
    </div>
  );
}

function GlobalOverviewChart({ overviewChartData }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={overviewChartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 140, 238, 0.2)" />
        <XAxis dataKey="label" tick={{ fill: "#bfc7ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.28)" }} />
        <YAxis tick={{ fill: "#bfc7ea", fontSize: 12 }} axisLine={{ stroke: "rgba(151, 140, 238, 0.3)" }} tickLine={{ stroke: "rgba(151, 140, 238, 0.28)" }} />
        <Tooltip
          cursor={{ fill: "rgba(124, 109, 234, 0.12)" }}
          contentStyle={{
            background: "rgba(14, 20, 46, 0.96)",
            border: "1px solid rgba(146, 132, 246, 0.36)",
            borderRadius: "10px",
            color: "#e2e8f0",
            boxShadow: "0 10px 28px rgba(2, 7, 24, 0.45)",
          }}
          labelStyle={{ color: "#d0d7f7", fontWeight: 600 }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#6d5df6" />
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
  background: "linear-gradient(180deg, rgba(28, 36, 74, 0.96), rgba(20, 28, 58, 0.95))",
  borderBottom: "1px solid rgba(116, 104, 241, 0.3)",
};

const tableCellStyle = {
  padding: "11px 14px",
  verticalAlign: "middle",
  color: "#d8e6ff",
  fontSize: "13px",
  lineHeight: 1.45,
  borderBottom: "1px solid rgba(108, 96, 230, 0.2)",
};

const filterBlockStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  border: "1px solid rgba(108, 94, 236, 0.42)",
  background: "rgba(16, 23, 51, 0.92)",
  borderRadius: "10px",
  padding: "9px 12px",
  color: "#d0d9ff",
  minHeight: "40px",
};

const plainInputStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#eaf2ff",
  fontSize: "13px",
  lineHeight: 1.4,
};

const plainSelectStyle = {
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#eaf2ff",
  fontSize: "13px",
  lineHeight: 1.4,
};

const primarySmallButtonStyle = {
  padding: "7px 12px",
  border: "1px solid rgba(124, 103, 243, 0.52)",
  borderRadius: "10px",
  background: "linear-gradient(135deg, #6d5df6, #5b4df0 72%, #2dd4ff)",
  color: "#f3efff",
  fontWeight: 700,
  fontSize: "12px",
  letterSpacing: "0.35px",
  cursor: "pointer",
  boxShadow: "0 0 20px rgba(109, 93, 246, 0.32)",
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
  background: "rgba(20, 29, 64, 0.74)",
  border: "1px solid rgba(113, 98, 236, 0.46)",
  color: "#ced9ff",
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