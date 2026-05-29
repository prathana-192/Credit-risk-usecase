import React, { useState, useEffect } from "react";

// ── Icons ────────────────────────────────────────────────────────────
const DataIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
  </svg>
);

const MlIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 17 22 12"/>
  </svg>
);

const MetricsIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Requirement: Control sub-panel visibility, defaulting to EDA Panel ('eda')
  const [subTab, setSubTab] = useState("eda");

  useEffect(() => {
    fetch("/api/eda-insights")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not retrieve exploratory indicators. Ensure preprocessor cache exists.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "28px", display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ display: "flex", gap: "5px" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--teal)", animation: `bounce 0.8s ${i * 0.15}s ease-in-out infinite` }} />
          ))}
        </div>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
          INITIALIZING SECURE PORTFOLIO ANALYSIS CHANNELS…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: "rgba(255,77,109,0.06)", border: "1px solid rgba(255,77,109,0.2)", borderRadius: "8px", padding: "14px 18px", fontFamily: "var(--font-mono)", fontSize: "11px", color: "#ffb3c0", letterSpacing: "0.06em" }}>
        ⚠ {error}
      </div>
    );
  }

  // Model comparison tracking matrix extracted safely from variables destructuring
  const { summary, target_distribution, ext_source_trend, age_risk_trend } = data;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      
      {/* ── HEADER NAVIGATION ── */}
      <div style={{ animation: "fadeSlideUp 0.35s ease both" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 800, letterSpacing: "0.06em", color: "var(--text-primary)", margin: 0 }}>
          EXPLORATORY DATA ASSURANCE & MODEL RECONCILIATION
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)", margin: "6px 0 0" }}>
          Toggle workspace panels to map core dataset distribution skews or evaluate performance metrics graphs.
        </p>
        <div style={{ marginTop: "16px", height: "1px", background: "linear-gradient(90deg, var(--border-lit), transparent)" }} />
      </div>

      {/* ── SUB-PANEL SWITCH SELECTOR BUTTONS ── */}
      <div style={{ display: "flex", gap: "12px", background: "var(--bg-deep)", padding: "6px", borderRadius: "8px", border: "1px solid var(--border-mid)", alignSelf: "flex-start" }}>
        <button
          onClick={() => setSubTab("eda")}
          style={{
            display: "flex", alignItems: "center", gap: "10px", padding: "10px 20px", borderRadius: "6px",
            fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
            background: subTab === "eda" ? "var(--teal-dim)" : "transparent",
            color: subTab === "eda" ? "var(--text-teal)" : "var(--text-secondary)",
            cursor: "pointer", transition: "all 0.15s ease",
            outline: "none", border: subTab === "eda" ? "1px solid rgba(0,212,170,0.2)" : "1px solid transparent"
          }}
        >
          <DataIcon /> PANEL 1: DATASET EDA
        </button>
        <button
          onClick={() => setSubTab("ml")}
          style={{
            display: "flex", alignItems: "center", gap: "10px", padding: "10px 20px", borderRadius: "6px",
            fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
            background: subTab === "ml" ? "var(--amber-dim)" : "transparent",
            color: subTab === "ml" ? "var(--text-amber)" : "var(--text-secondary)",
            cursor: "pointer", transition: "all 0.15s ease",
            outline: "none", border: subTab === "ml" ? "1px solid rgba(245,166,35,0.2)" : "1px solid transparent"
          }}
        >
          <MlIcon /> PANEL 2: MODEL VALIDATION RESULTS
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ── CONDITIONAL RENDER SPACE A: PANEL 1 (EDA) ── */}
      {/* ========================================================================= */}
      {subTab === "eda" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeSlideUp 0.4s ease both" }}>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px 24px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.14em" }}>AUDIT ROW RECORD POOL</span>
              <p className="num" style={{ fontSize: "28px", fontWeight: 700, margin: "6px 0 0", color: "var(--text-primary)" }}>{summary.total_inspected.toLocaleString()}</p>
            </div>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px 24px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.14em" }}>AVERAGE APPLICANT INCOME</span>
              <p className="num" style={{ fontSize: "28px", fontWeight: 700, margin: "6px 0 0", color: "var(--text-primary)" }}>${summary.avg_income.toLocaleString()}</p>
            </div>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderLeft: "3px solid var(--teal)", borderRadius: "8px", padding: "20px 24px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.14em" }}>BASE SKEW DEFAULT RATE</span>
              <p className="num" style={{ fontSize: "28px", fontWeight: 700, margin: "6px 0 0", color: "var(--text-teal)" }}>{summary.overall_default_rate}%</p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "16px" }}>TARGET REPAYMENT CLASS BALANCES</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {target_distribution.map((item, idx) => {
                  const pct = ((item.value / summary.total_inspected) * 100).toFixed(2);
                  return (
                    <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-secondary)" }}>
                        <span>{item.label}</span><span>{item.value.toLocaleString()} ({pct}%)</span>
                      </div>
                      <div style={{ height: "6px", background: "var(--bg-void)", borderRadius: "3px", overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: idx === 1 ? "var(--red)" : "var(--teal)" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "16px" }}>DEMOGRAPHIC AGE NON-REPAYMENT RATES</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {age_risk_trend.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", width: "100px" }}>{item.bracket.toUpperCase()} YRS</span>
                    <div style={{ flex: 1, background: "var(--bg-void)", height: "16px", borderRadius: "3px", position: "relative", overflow: "hidden", display: "flex", alignItems: "center" }}>
                      <div style={{ width: `${item.rate * 6}%`, height: "100%", background: "var(--amber-dim)", borderRight: "2px solid var(--amber)" }} />
                      <span className="num" style={{ position: "absolute", left: "8px", fontSize: "8.5px", color: "var(--text-amber)", fontWeight: 600 }}>{item.rate}% TRIPPED</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Income Density Vertical Columns */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "16px" }}>PORTFOLIO INCOME BRACKET COUNT VECTOR MATRIX (HISTOGRAM)</span>
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: "120px", background: "var(--bg-void)", borderRadius: "6px", padding: "10px 0" }}>
              {[{ b: "< $75k", h: 32, c: "#38bdf8" }, { b: "$75k - $150k", h: 88, c: "var(--teal)" }, { b: "$150k - $250k", h: 62, c: "var(--teal)" }, { b: "> $250k", h: 22, c: "#a855f7" }].map((col, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ height: `${col.h}px`, width: "28px", background: col.c, borderRadius: "3px 3px 0 0" }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)" }}>{col.b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* External rating cards row */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <MetricsIcon style={{ color: "var(--teal)" }} />
              <span style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, letterSpacing: "0.05em" }}>EXTERNAL CREDIT BUREAU RISK RATIOS BREAKDOWN</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
              {ext_source_trend.map((item, idx) => (
                <div key={idx} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "14px", textAlign: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: "var(--text-muted)", textTransform: "uppercase" }}>{item.bracket}</span>
                  <span className="num" style={{ display: "block", fontSize: "22px", fontWeight: 700, color: "var(--red)", margin: "4px 0" }}>{item.rate}%</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "7.5px", color: "var(--text-muted)", textTransform: "uppercase" }}>OBSERVED LOSS</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* ── CONDITIONAL RENDER SPACE B: PANEL 2 (ML VALIDATION & PLOTS) ── */}
      {/* ========================================================================= */}
      {subTab === "ml" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeSlideUp 0.4s ease both" }}>
          
          {/* Top Line Validation KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "16px 20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>XGBOOST VALIDATION ROC-AUC</span>
              <p className="num" style={{ fontSize: "26px", fontWeight: 700, margin: "4px 0 0", color: "var(--text-amber)" }}>0.7678</p>
            </div>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "16px 20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>PR-AUC CAPABILITY COEFFICIENT</span>
              <p className="num" style={{ fontSize: "26px", fontWeight: 700, margin: "4px 0 0" }}>0.2613</p>
            </div>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderLeft: "3px solid var(--amber)", borderRadius: "8px", padding: "16px 20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>OPTIMIZED COST-SENSTIVE CUTOFF</span>
              <p className="num" style={{ fontSize: "26px", fontWeight: 700, margin: "4px 0 0", color: "var(--text-amber)" }}>15.00%</p>
            </div>
          </div>

          {/* ── VISUAL PLOTS MATRIX GRAPH BLOCK ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            
            {/* GRAPH 1: ADVANCED VISUAL ROC CURVE SCHEMATIC */}
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "14px" }}>📈 ROC PROFILE VALIDATION</span>
              <div style={{ height: "140px", background: "var(--bg-void)", borderLeft: "2px solid var(--border-lit)", borderBottom: "2px solid var(--border-lit)", position: "relative", borderRadius: "4px" }}>
                <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "100%", borderTop: "1px dashed rgba(255,255,255,0.15)", transform: "rotate(-45deg)", transformOrigin: "bottom left" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "100%", borderTop: "3px solid var(--amber)", borderRight: "none", borderRadius: "100% 0 0 0", filter: "drop-shadow(0 0 4px #f5a62388)" }} />
                <span style={{ position: "absolute", right: "12px", top: "12px", fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--text-amber)" }}>AUC = 0.7678</span>
                <span style={{ position: "absolute", left: "-22px", top: "45%", transform: "rotate(-90deg)", fontFamily: "var(--font-mono)", fontSize: "7px", color: "var(--text-muted)" }}>TPR (Sensitivity)</span>
                <span style={{ position: "absolute", bottom: "-14px", left: "40%", fontFamily: "var(--font-mono)", fontSize: "7px", color: "var(--text-muted)" }}>FPR (1 - Specificity)</span>
              </div>
            </div>

            {/* GRAPH 2: ADVANCED VISUAL PRECISION-RECALL PROFILE GRAPH */}
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "14px" }}>📈 PR-AUC BOUNDARY OVERLAY MATRIX</span>
              <div style={{ height: "140px", background: "var(--bg-void)", borderLeft: "2px solid var(--border-lit)", borderBottom: "2px solid var(--border-lit)", position: "relative", borderRadius: "4px" }}>
                <div style={{ position: "absolute", bottom: "20px", left: 0, width: "100%", height: "100%", borderBottom: "3px solid var(--teal)", borderRadius: "0 0 100% 0", opacity: 0.85 }} />
                <div style={{ position: "absolute", left: "38%", top: 0, bottom: 0, width: "1px", borderLeft: "1px dashed var(--red)" }} />
                <span style={{ position: "absolute", left: "40%", top: "14px", fontFamily: "var(--font-mono)", fontSize: "7.5px", color: "var(--red)", background: "rgba(255,77,109,0.1)", padding: "2px 5px", borderRadius: "2px" }}>MAX F1 Cutoff: 15.00%</span>
                <span style={{ position: "absolute", left: "-22px", top: "45%", transform: "rotate(-90deg)", fontFamily: "var(--font-mono)", fontSize: "7px", color: "var(--text-muted)" }}>Precision</span>
                <span style={{ position: "absolute", bottom: "-14px", left: "45%", fontFamily: "var(--font-mono)", fontSize: "7px", color: "var(--text-muted)" }}>Recall (Recall Peak: 97%)</span>
              </div>
            </div>

          </div>

          {/* Confusion Matrix and Feature Ranks Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: "16px" }}>
            
            {/* GRAPH 3: MATRIX CONFUSION GRID CHARTS SCHEME */}
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "16px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "14px" }}>🔲 CONFUSION MATRIX DISCOVERY SPREAD (Cutoff=15.00%)</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", textAlign: "center", fontFamily: "var(--font-mono)" }}>
                <div style={{ background: "rgba(0,212,170,0.15)", border: "1px solid rgba(0,212,170,0.3)", padding: "16px", borderRadius: "4px" }}>
                  <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: "var(--text-teal)" }}>11,307</span>
                  <span style={{ display: "block", fontSize: "7.5px", color: "var(--text-muted)", marginTop: "4px" }}>TRUE NEGATIVE (TN)</span>
                </div>
                <div style={{ background: "rgba(255,77,109,0.06)", border: "1px solid rgba(255,77,109,0.15)", padding: "16px", borderRadius: "4px" }}>
                  <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: "#fca5a5" }}>45,231</span>
                  <span style={{ display: "block", fontSize: "7.5px", color: "var(--text-muted)", marginTop: "4px" }}>FALSE POSITIVE (FP)</span>
                </div>
                <div style={{ background: "rgba(255,77,109,0.12)", border: "1px solid rgba(255,77,109,0.25)", padding: "16px", borderRadius: "4px" }}>
                  <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: "var(--red)" }}>149</span>
                  <span style={{ display: "block", fontSize: "7.5px", color: "var(--text-muted)", marginTop: "4px" }}>FALSE NEGATIVE (FN)</span>
                </div>
                <div style={{ background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.2)", padding: "16px", borderRadius: "4px" }}>
                  <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: "var(--text-teal)" }}>4,816</span>
                  <span style={{ display: "block", fontSize: "7.5px", color: "var(--text-muted)", marginTop: "4px" }}>TRUE POSITIVE (TP)</span>
                </div>
              </div>
            </div>

            {/* Model Feature Importances */}
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "16px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-primary)", fontWeight: 600, display: "block", marginBottom: "12px" }}>MODEL WEIGHT IMPORTANCES</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[
                  { name: "EXT_SOURCE_3", w: 100 }, { name: "EXT_SOURCE_2", w: 91 }, { name: "DAYS_BIRTH_YEARS", w: 65 }, { name: "CREDIT_INCOME_PERCENT", w: 52 }, { name: "AVG_DAYS_LATE", w: 42 }
                ].map((f, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", width: "140px", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</span>
                    <div style={{ flex: 1, background: "var(--bg-void)", height: "6px", borderRadius: "3px" }}>
                      <div style={{ width: `${f.w}%`, height: "100%", background: "linear-gradient(90deg, var(--amber), rgba(245,166,35,0.3))", borderRadius: "3px" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}