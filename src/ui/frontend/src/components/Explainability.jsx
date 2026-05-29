import React, { useState, useEffect } from "react";

const FeatureIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

export default function Explainability() {
  const [ids, setIds] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [explainData, setExplainData] = useState(null);

  useEffect(() => {
    fetch("/api/applicants")
      .then((r) => r.json())
      .then((j) => setIds(j.data || []))
      .catch((err) => console.error("Error loading IDs", err));
  }, []);

  const fetchExplanation = async () => {
    if (!selectedId) return;
    setLoading(true);
    setExplainData(null);
    try {
      const res = await fetch("/api/underwrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: parseInt(selectedId) }),
      });
      const json = await res.json();
      setExplainData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      
      {/* HEADER */}
      <div style={{ animation: "fadeSlideUp 0.35s ease both" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 800, letterSpacing: "0.06em", color: "var(--text-primary)", margin: 0 }}>
          SHAP EXPLAINABILITY ENGINE
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)", margin: "8px 0 0" }}>
          Explainable AI workspace translating raw model weights into logical, auditable plain-English business reasons.
        </p>
        <div style={{ marginTop: "18px", height: "1px", background: "linear-gradient(90deg, var(--border-lit), transparent)" }} />
      </div>

      {/* CONTROLS */}
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px 24px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.14em" }}>AUDIT APPLICANT ATTACHMENT</span>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px", padding: "9px 24px", cursor: "pointer", outline: "none" }}
        >
          <option value="">── Choose Client ID ──</option>
          {ids.map((id) => (
            <option key={id} value={id}>{id}</option>
          ))}
        </select>
        <button
          onClick={fetchExplanation}
          disabled={loading || !selectedId}
          style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", padding: "10px 22px", borderRadius: "6px", border: "none", background: !selectedId ? "var(--bg-hover)" : "var(--teal)", color: "#080b12", cursor: "pointer" }}
        >
          {loading ? "COMPUTING EXPLANATION..." : "EXPLAIN AUDIT PROFILE"}
        </button>
      </div>

      {/* EXPLANATION OUTPUT GRID */}
      {explainData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", animation: "fadeSlideUp 0.4s ease both" }}>
          
          {/* 1. MASTER SUMMARY PARAGRAPH CARD */}
          <div style={{ 
            background: explainData.risk_band === "HIGH RISK" ? "rgba(255,77,109,0.06)" : "rgba(0,212,170,0.04)", 
            border: `1px solid ${explainData.risk_band === "HIGH RISK" ? "rgba(255,77,109,0.25)" : "var(--border-mid)"}`,
            borderRadius: "8px", padding: "20px 24px" 
          }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>EXECUTIVE UNDERWRITING LOGIC SUMMARY</span>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "13.5px", color: "var(--text-primary)", lineHeight: 1.6, margin: "8px 0 0", letterSpacing: "0.01em" }}>
              {explainData.text_conclusion}
            </p>
          </div>

          {/* 2. EXPLICIT DETAILED ATTRIBUTION ROWS */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
              <FeatureIcon style={{ color: "var(--text-teal)" }} />
              <span style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, letterSpacing: "0.06em" }}>DETAILED FEATURE BREAKDOWNS & CORRELATIONS</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {explainData.top_drivers.map((row, i) => {
                const positive = row.SHAP_Value > 0;
                const barColor = positive ? "var(--red)" : "var(--green)";
                const pct = Math.min((Math.abs(row.SHAP_Value) / 0.4) * 100, 100);

                return (
                  <div key={i} style={{ 
                    background: "var(--bg-void)", 
                    border: "1px solid var(--border-dim)", 
                    borderRadius: "6px", 
                    padding: "16px 20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px"
                  }}>
                    {/* Upper row: Label and Weight */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
                      <span style={{ fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 600, color: "var(--text-primary)" }}>
                        {row.Feature} <span style={{ fontSize: "9px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>({row.RawFeatureCode})</span>
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, color: barColor }}>
                        {positive ? "➕ Risk Factor" : "🍏 Mitigating Factor"} ({row.SHAP_Value > 0 ? "+" : ""}{row.SHAP_Value.toFixed(4)})
                      </span>
                    </div>

                    {/* Progress representation graph bar */}
                    <div style={{ height: "4px", background: "var(--bg-surface)", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: barColor, borderRadius: "2px", transition: "width 0.6s ease" }} />
                    </div>

                    {/* Plain-English narrative statement block */}
                    <div style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.5, letterSpacing: "0.01em" }}>
                      {row.Interpretation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}