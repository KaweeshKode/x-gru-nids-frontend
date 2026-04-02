import React from "react";
import { Activity } from "lucide-react";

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

export default function SidebarNavigation({
  isMobile,
  showStickyBrand,
  tabItems,
  activeTab,
  onTabChange,
}) {
  return (
    <div
      style={{
        flex: isMobile ? "1 1 100%" : "0 0 244px",
        width: isMobile ? "100%" : "auto",
        alignSelf: "stretch",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {!isMobile && showStickyBrand && (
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
          position: isMobile ? "relative" : "sticky",
          top: isMobile ? "auto" : showStickyBrand ? "calc(24px + 85px)" : "24px",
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
              onClick={() => onTabChange(key)}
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
  );
}
