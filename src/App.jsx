import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Upload, BarChart3, FileSearch } from "lucide-react";
import "./App.css";

import UploadPanel from "./components/UploadPanel";
import SummaryCards from "./components/SummaryCards";
import AlertFilters from "./components/AlertFilters";
import AlertTable from "./components/AlertTable";
import ExplanationPanel from "./components/ExplanationPanel";
import GlobalInsightsPanel from "./components/GlobalInsightsPanel";
import XaiQualityPanel from "./components/XaiQualityPanel";
import ForensicReportsPanel from "./components/ForensicReportsPanel";
import SidebarNavigation from "./components/layout/SidebarNavigation";
import MainHeaderCard from "./components/layout/MainHeaderCard";
import GlobalOverviewChart from "./components/charts/GlobalOverviewChart";

import useViewportWidth from "./hooks/useViewportWidth";
import useScrollThreshold from "./hooks/useScrollThreshold";
import { filterAndSortResults } from "./utils/resultsFiltering";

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

  const showStickyBrand = useScrollThreshold(280);
  const viewportWidth = useViewportWidth(1280);

  const isMobile = viewportWidth <= 768;
  const isTablet = viewportWidth <= 1120;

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

  const filteredResults = useMemo(
    () =>
      filterAndSortResults({
        results,
        labelFilter,
        searchText,
        minAlertScore,
        sortMode,
      }),
    [results, labelFilter, searchText, minAlertScore, sortMode],
  );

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
      <div style={{ maxWidth: "1440px", margin: "0 auto", padding: isMobile ? "16px 10px 22px" : "28px 24px 32px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "20px",
            flexWrap: isTablet ? "wrap" : "nowrap",
            flexDirection: isMobile ? "column" : "row",
          }}
        >
          <SidebarNavigation
            isMobile={isMobile}
            showStickyBrand={showStickyBrand}
            tabItems={tabItems}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <div style={{ flex: "1 1 920px", minWidth: 0, width: isMobile ? "100%" : "auto" }}>
            <MainHeaderCard
              isMobile={isMobile}
              showStickyBrand={showStickyBrand}
              modelInfo={modelInfo}
              cardStyle={cardStyle}
            />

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
              isMobile={isMobile}
            />

            {summary && (
              <>
                <SummaryCards
                  summaryCardStyle={summaryCardStyle}
                  summary={summary}
                  isMobile={isMobile}
                />

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isTablet ? "1fr" : "minmax(0, 1.15fr) minmax(360px, 0.85fr)",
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
                      isMobile={isMobile}
                    />

                    <AlertTable
                      rows={filteredResults}
                      onExplain={handleExplain}
                      tableHeaderStyle={tableHeaderStyle}
                      tableCellStyle={tableCellStyle}
                      primarySmallButtonStyle={primarySmallButtonStyle}
                      isMobile={isMobile}
                    />
                  </div>

                  <ExplanationPanel
                    cardStyle={cardStyle}
                    xaiData={xaiData}
                    selectedWindowId={selectedWindowId}
                    explaining={explaining}
                    explanationBannerStyle={explanationBannerStyle}
                    isMobile={isMobile}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <GlobalInsightsPanel
                    summary={summary}
                    globalXai={globalXai}
                    isMobile={isMobile}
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
                isMobile={isMobile}
                isTablet={isTablet}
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
                isMobile={isMobile}
                isTablet={isTablet}
              />
            )}
          </div>
        </div>
      </div>
    </div>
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