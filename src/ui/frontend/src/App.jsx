import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import Underwrite from "./components/Underwrite";
import Chatbot from "./components/Chatbot";
import Explainability from "./components/Explainability"; // NEW EXPLAINABILITY VIEW IMPORT
import PolicyRules from "./components/PolicyRules";

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const ChatIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const PulseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

// New Icon component added for Explainability module link mapping
const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

// New Icon component added for Policy Rules module link mapping
const ScaleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = time.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = time.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }).toUpperCase();

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "var(--bg-void)" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: "260px",
        background: "var(--bg-deep)",
        borderRight: "1px solid var(--border-mid)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        height: "100vh",
        zIndex: 20,
        overflow: "hidden",
      }}>

        {/* Sidebar top accent line */}
        <div style={{ height: "2px", background: "linear-gradient(90deg, var(--teal), var(--amber), transparent)", flexShrink: 0 }} />

        {/* Brand Section Updated: Changed NEOSTATS to Credit Risk Intelligence */}
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid var(--border-dim)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "4px" }}>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "20px",
              fontWeight: 800,
              letterSpacing: "0.04em",
              color: "var(--text-teal)",
              lineHeight: 1.2,
            }}>CREDIT RISK<br />INTELLIGENCE</span>
            <span style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--amber)",
              letterSpacing: "0.05em",
              background: "var(--amber-dim)",
              border: "1px solid rgba(245,166,35,0.2)",
              padding: "1px 5px",
              borderRadius: "2px",
              alignSelf: "flex-start"
            }}>v2.1</span>
          </div>
        </div>

        {/* Live clock */}
        <div style={{ padding: "14px 24px", borderBottom: "1px solid var(--border-dim)", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "18px", fontWeight: 500, color: "var(--text-primary)", letterSpacing: "0.05em" }}>
              {timeStr}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.08em" }}>
              {dateStr}
            </span>
          </div>
        </div>

        {/* Nav section label */}
        <div style={{ padding: "20px 24px 10px", flexShrink: 0 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.2em", color: "var(--text-muted)", textTransform: "uppercase" }}>
            ── MODULES
          </span>
        </div>

        {/* Navigation - Expanded from 3 tabs to all 5 required system modules */}
        <nav style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: "4px", flexShrink: 0 }}>
          {[
            { id: "dashboard", label: "Exploratory Dashboard", sub: "Portfolio Data Profiling", Icon: GridIcon },
            { id: "underwrite", label: "Credit Risk Predictor", sub: "Risk Audit & Scoring", Icon: ShieldIcon },
            { id: "explainability", label: "SHAP Explainability", sub: "Local Feature Attributions", Icon: EyeIcon },
            { id: "policyrules", label: "ML Rule Engine", sub: "Compliance Filter Gates", Icon: ScaleIcon },
            { id: "chatbot", label: "Talk-to-Data", sub: "Natural Language Query", Icon: ChatIcon },
          ].map(({ id, label, sub, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 14px",
                  borderRadius: "6px",
                  border: active ? "1px solid rgba(0,212,170,0.25)" : "1px solid transparent",
                  background: active ? "var(--teal-dim)" : "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s ease",
                  width: "100%",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "var(--bg-hover)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{
                  position: "absolute", left: 0, top: "20%", bottom: "20%", width: "2px",
                  background: active ? "var(--teal)" : "transparent",
                  borderRadius: "0 2px 2px 0",
                  transition: "background 0.15s ease",
                }} />

                <div style={{
                  color: active ? "var(--text-teal)" : "var(--text-muted)",
                  flexShrink: 0,
                  transition: "color 0.15s",
                }}>
                  <Icon />
                </div>

                <div>
                  <div style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "13px",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    color: active ? "var(--text-teal)" : "var(--text-secondary)",
                    transition: "color 0.15s",
                  }}>{label}</div>
                  <div style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "9px",
                    color: active ? "rgba(0,212,170,0.6)" : "var(--text-muted)",
                    letterSpacing: "0.05em",
                    marginTop: "2px",
                  }}>{sub}</div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Status panel */}
        <div style={{ padding: "16px", borderTop: "1px solid var(--border-dim)", flexShrink: 0 }}>
          <div style={{
            background: "var(--bg-void)",
            border: "1px solid var(--border-mid)",
            borderRadius: "6px",
            padding: "12px 14px",
            marginBottom: "10px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
                Decision Threshold
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 600, color: "var(--amber)" }}>
                15.00%
              </span>
            </div>
            <div style={{ height: "3px", background: "var(--bg-elevated)", borderRadius: "2px", overflow: "hidden" }}>
              <div style={{ width: "10.26%", height: "100%", background: "linear-gradient(90deg, var(--amber), rgba(245,166,35,0.5))", borderRadius: "2px" }} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 0" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div className="pulse-teal" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--teal)" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <PulseIcon style={{ color: "var(--text-muted)" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.12em" }}>
                SYSTEM NOMINAL
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div style={{ marginLeft: "260px", flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* Top header bar */}
        <header style={{
          height: "52px",
          background: "var(--bg-deep)",
          borderBottom: "1px solid var(--border-dim)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 32px",
          position: "sticky",
          top: 0,
          zIndex: 10,
          flexShrink: 0,
        }}>
          {/* Breadcrumb Header Update: Changed NEOSTATS to CREDIT RISK SYSTEM */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
              CREDIT RISK SYSTEM
            </span>
            <span style={{ color: "var(--border-lit)", fontSize: "12px" }}>›</span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 600, color: "var(--text-teal)", letterSpacing: "0.08em" }}>
              {activeTab === "dashboard" ? "EXPLORATORY DASHBOARD" : activeTab === "underwrite" ? "UNDERWRITING ENGINE" : activeTab === "explainability" ? "SHAP EXPLAINABILITY" : activeTab === "policyrules" ? "POLICY RULE ENGINE" : "TALK-TO-DATA"}
            </span>
          </div>

          {/* Right badges Update: Changed "XGBoost · LightGBM" to show only LightGBM */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "var(--teal-dim)", border: "1px solid rgba(0,212,170,0.15)",
              padding: "4px 10px", borderRadius: "4px",
            }}>
              <div className="pulse-teal" style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--teal)", flexShrink: 0 }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-teal)", letterSpacing: "0.1em" }}>LIVE</span>
            </div>
            <div style={{
              background: "var(--amber-dim)", border: "1px solid rgba(245,166,35,0.15)",
              padding: "4px 10px", borderRadius: "4px",
            }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--amber)", letterSpacing: "0.1em" }}>XGBoost</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "32px 40px", maxWidth: "1160px", width: "100%" }}>
          <div key={activeTab} className="animate-fade-up">
            {activeTab === "dashboard" && <Dashboard />}
            {activeTab === "underwrite" && <Underwrite />}
            {activeTab === "explainability" && <Explainability />}
            {activeTab === "policyrules" && <PolicyRules />}
            {activeTab === "chatbot" && <Chatbot />}
          </div>
        </main>

        {/* Footer Update: Changed NEOSTATS to CREDIT RISK SYSTEM */}
        <footer style={{
          borderTop: "1px solid var(--border-dim)",
          padding: "12px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexShrink: 0,
        }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.12em" }}>
            © 2026 CREDIT RISK SYSTEM · OPERATIONAL INTELLIGENCE PLATFORM
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
            MODEL: HOME CREDIT DEFAULT RISK · AUC 0.786
          </span>
        </footer>
      </div>

    </div>
  );
}