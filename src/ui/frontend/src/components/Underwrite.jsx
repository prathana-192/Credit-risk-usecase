import React, { useState, useEffect } from "react";

// ── tiny inline icons ────────────────────────────────────────────────
const RunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const AlertIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const ShapIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

// ── helpers ──────────────────────────────────────────────────────────
function getBandConfig(band) {
  if (!band) return {};
  const b = band.toUpperCase();
  if (b.includes("HIGH"))   return { color: "var(--red)",   bg: "rgba(255,77,109,0.08)",   border: "rgba(255,77,109,0.22)",  label: "HIGH RISK" };
  if (b.includes("MEDIUM")) return { color: "#f59e0b",      bg: "rgba(245,158,11,0.08)",   border: "rgba(245,158,11,0.22)",   label: "MEDIUM RISK" };
  return                           { color: "var(--green)", bg: "rgba(34,197,94,0.08)",    border: "rgba(34,197,94,0.22)",   label: "LOW RISK" };
}

function ScoreGauge({ score }) {
  const pct = Math.min(Math.max(parseFloat(score) || 0, 0), 100);
  const color = pct > 30 ? "var(--red)" : pct > 10 ? "#f59e0b" : "var(--green)";
  const r = 52, cx = 64, cy = 64;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
      <svg width="128" height="128" viewBox="0 0 128 128">
        {/* Track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg-void)" strokeWidth="10"/>
        {/* Fill */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeDashoffset={circ / 4}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}88)`, transition: "stroke-dasharray 0.8s ease" }}
        />
        {/* Label */}
        <text x={cx} y={cy - 6} textAnchor="middle" fill={color}
          style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 800 }}>
          {pct.toFixed(1)}%
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="var(--text-muted)"
          style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.12em" }}>
          DEFAULT PROB
        </text>
      </svg>
    </div>
  );
}

export default function Underwrite() {
  const [ids, setIds] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [auditData, setAuditData] = useState(null);
  const [idsLoading, setIdsLoading] = useState(true);
  
  // New change state tracking variable to display model attributes dynamically
  const [activeModelUsed, setActiveModelUsed] = useState("XGBoost");

  // ── NEW CORES: WHAT-IF SIMULATION SWITCH STATES ──
  const [inputMode, setInputMode] = useState("db"); // 'db' or 'simulate'
  const [simFeatures, setSimFeatures] = useState({
    EXT_SOURCE_3: 0.55,
    EXT_SOURCE_2: 0.61,
    CREDIT_INCOME_PERCENT: 2.3,
    AVG_DAYS_LATE: 0.0
  });

  useEffect(() => {
    fetch("/api/applicants")
      .then(r => r.json())
      .then(j => { setIds(j.data || []); setIdsLoading(false); })
      .catch(() => setIdsLoading(false));
  }, []);

  const runAudit = async () => {
    if (inputMode === "db" && !selectedId) return;
    setLoading(true);
    setAuditData(null);
    try {
      const payload = inputMode === "db"
        ? { client_id: parseInt(selectedId) }
        : { client_id: 100002, overrides: simFeatures };

      const res = await fetch("/api/underwrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setAuditData(json);
      
      // Update the active badge layout dynamically based on the engine used
      if (json.model_name) {
        setActiveModelUsed(json.model_name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const band = getBandConfig(auditData?.risk_band);
  const maxShap = auditData?.top_drivers ? Math.max(...auditData.top_drivers.map(d => Math.abs(d.SHAP_Value || 0))) : 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

      {/* ── PAGE HEADER UPDATED: TITLE CHANGED TO CREDIT RISK PREDICTOR ── */}
      <div style={{ animation: "fadeSlideUp 0.35s ease both" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{
              fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 800,
              letterSpacing: "0.06em", color: "var(--text-primary)", margin: 0, lineHeight: 1,
            }}>
              CREDIT RISK PREDICTOR
            </h1>
            <p style={{
              fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)",
              margin: "8px 0 0", letterSpacing: "0.02em",
            }}>
              Evaluate client characteristics against model configurations and compliance vectors.
            </p>
          </div>
          <div style={{
            display: "flex", flexDirection: "column", gap: "4px", alignSelf: "flex-start"
          }}>
            <div style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "var(--amber-dim)", border: "1px solid rgba(245,166,35,0.2)",
              padding: "6px 12px", borderRadius: "4px",
            }}>
              <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--amber)" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--amber)", letterSpacing: "0.14em" }}>
                THRESHOLD · 15.00%
              </span>
            </div>
            {/* Dynamic Model Sub-Badge */}
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--text-muted)", textAlign: "right", paddingRight: "4px" }}>
              ENGINE: {activeModelUsed.toUpperCase()}
            </div>
          </div>
        </div>
        <div style={{ marginTop: "18px", height: "1px", background: "linear-gradient(90deg, var(--border-lit), transparent)" }} />
      </div>

      {/* Toggler Bar */}
      <div style={{ display: "flex", gap: "8px", background: "var(--bg-deep)", padding: "4px", borderRadius: "6px", border: "1px solid var(--border-mid)", alignSelf: "flex-start" }}>
        <button onClick={() => { setInputMode("db"); setAuditData(null); }} style={{ padding: "6px 12px", border: "none", borderRadius: "4px", fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, cursor: "pointer", background: inputMode === "db" ? "var(--bg-surface)" : "transparent", color: inputMode === "db" ? "var(--text-teal)" : "var(--text-muted)", transition: "all 0.15s" }}>
          📁 SYSTEM CLIENT ACCOUNTS
        </button>
        <button onClick={() => { setInputMode("simulate"); setAuditData(null); }} style={{ padding: "6px 12px", border: "none", borderRadius: "4px", fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, cursor: "pointer", background: inputMode === "simulate" ? "var(--bg-surface)" : "transparent", color: inputMode === "simulate" ? "var(--text-amber)" : "var(--text-muted)", transition: "all 0.15s" }}>
          🛠️ LIVE WHAT-IF SIMULATOR
        </button>
      </div>

      {/* Input Options row selection parameters */}
      {inputMode === "db" ? (
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-mid)",
          borderRadius: "8px", padding: "20px 24px",
          display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap",
          animation: "fadeSlideUp 0.35s 0.05s ease both",
        }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.14em", textTransform: "uppercase", flexShrink: 0 }}>
            SELECT CLIENT ID
          </span>
          <div style={{ width: "1px", height: "24px", background: "var(--border-mid)" }} />
          <div style={{ position: "relative", flex: "1", minWidth: "200px", maxWidth: "280px" }}>
            <select
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
              disabled={idsLoading}
              style={{
                width: "100%", background: "var(--bg-void)", border: "1px solid var(--border-lit)",
                borderRadius: "6px", color: selectedId ? "var(--text-primary)" : "var(--text-muted)",
                fontFamily: "var(--font-mono)", fontSize: "12px", padding: "9px 36px 9px 14px", appearance: "none",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%234a5a6b' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", cursor: "pointer", outline: "none",
              }}
            >
              <option value="">{idsLoading ? "Loading applicants…" : "── Choose System Applicant ID ──"}</option>
              {ids.map(id => <option key={id} value={id}>{id}</option>)}
            </select>
          </div>

          <button
            onClick={runAudit}
            disabled={loading || !selectedId}
            style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", padding: "10px 22px", borderRadius: "6px", border: "none", background: loading || !selectedId ? "var(--bg-hover)" : "var(--teal)", color: loading || !selectedId ? "var(--text-muted)" : "#080b12", cursor: loading || !selectedId ? "not-allowed" : "pointer", transition: "all 0.15s ease", boxShadow: !loading && selectedId ? "0 0 20px rgba(0,212,170,0.3)" : "none", flexShrink: 0 }}
          >
            {loading ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
                PROCESSING…
              </>
            ) : <><RunIcon /> RUN AUDIT</>}
          </button>
        </div>
      ) : (
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", gap: "20px", animation: "fadeSlideUp 0.35s 0.05s ease both" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>EXT_SOURCE_3 (BUREAU RATING 3)</label>
              <input type="number" step="0.01" min="0" max="1" value={simFeatures.EXT_SOURCE_3} onChange={e => setSimFeatures({...simFeatures, EXT_SOURCE_3: parseFloat(e.target.value) || 0})} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "10px 14px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>EXT_SOURCE_2 (AGENCY SCORE 2)</label>
              <input type="number" step="0.01" min="0" max="1" value={simFeatures.EXT_SOURCE_2} onChange={e => setSimFeatures({...simFeatures, EXT_SOURCE_2: parseFloat(e.target.value) || 0})} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "10px 14px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>CREDIT / INCOME LEVERAGE RATIO</label>
              <input type="number" step="0.1" min="0" value={simFeatures.CREDIT_INCOME_PERCENT} onChange={e => setSimFeatures({...simFeatures, CREDIT_INCOME_PERCENT: parseFloat(e.target.value) || 0})} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "10px 14px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>AVG REPAYMENT DAYS LATE</label>
              <input type="number" step="1" min="0" value={simFeatures.AVG_DAYS_LATE} onChange={e => setSimFeatures({...simFeatures, AVG_DAYS_LATE: parseFloat(e.target.value) || 0})} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "10px 14px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px", outline: "none" }} />
            </div>
          </div>
          <button onClick={runAudit} disabled={loading} style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", padding: "11px 24px", borderRadius: "6px", border: "none", background: "var(--amber)", color: "#080b12", cursor: "pointer", width: "fit-content", boxShadow: "0 0 20px rgba(245,166,35,0.2)" }}>
            {loading ? "PREDICTING..." : <><RunIcon /> ESTIMATE DELINQUENCY PROBABILITY</>}
          </button>
        </div>
      )}

      {/* ── RESULTS PANELS ── */}
      {auditData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: "16px", alignItems: "stretch", animation: "fadeSlideUp 0.4s ease both" }}>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px 28px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px" }}>
              <ScoreGauge score={auditData.risk_score} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.14em", textTransform: "uppercase" }}>RISK SCORE</span>
            </div>

            <div style={{ background: band.bg, border: `1px solid ${band.border}`, borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: "120px", height: "120px", background: `radial-gradient(circle at top right, ${band.color}18, transparent 70%)` }} />
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "12px" }}>RISK CLASSIFICATION</div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 800, color: band.color, letterSpacing: "0.06em", lineHeight: 1, textShadow: `0 0 24px ${band.color}66` }}>{auditData.risk_band}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: band.color, opacity: 0.6, marginTop: "6px" }}>CLASSIFICATION BAND</div>
              </div>
            </div>

            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "12px" }}>POLICY ENFORCEMENT</div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, color: "var(--text-teal)", letterSpacing: "0.04em", lineHeight: 1.3 }}>{auditData.policy_action}</div>
                <div style={{ marginTop: "14px", display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--teal-dim)", border: "1px solid rgba(0,212,170,0.15)", padding: "4px 10px", borderRadius: "3px" }}>
                  <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--teal)" }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-teal)", letterSpacing: "0.12em" }}>AUTOMATED DECISION</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", animation: "fadeSlideUp 0.4s 0.08s ease both" }}>
            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-dim)", background: "var(--bg-elevated)", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "3px", height: "28px", background: "var(--amber)", borderRadius: "2px" }} />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <ShapIcon style={{ color: "var(--amber)" }} />
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-primary)" }}>RISK DRIVERS</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--amber)", background: "var(--amber-dim)", border: "1px solid rgba(245,166,35,0.2)", padding: "2px 6px", borderRadius: "2px", letterSpacing: "0.1em" }}>SHAP</span>
                  </div>
                </div>
              </div>
              <div style={{ padding: "8px 0" }}>
                {auditData.top_drivers && auditData.top_drivers.map((row, i) => {
                  const val = row.SHAP_Value || 0;
                  const pct = Math.abs(val) / maxShap * 100;
                  const positive = val > 0;
                  const barColor = positive ? "var(--red)" : "var(--green)";
                  return (
                    <div key={i} style={{ padding: "10px 20px", borderBottom: i < auditData.top_drivers.length - 1 ? "1px solid var(--border-dim)" : "none" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-secondary)", letterSpacing: "0.04em" }}>{row.Feature}</span>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 600, color: positive ? "var(--red)" : "var(--green)" }}>{positive ? "+" : ""}{val.toFixed(4)}</span>
                      </div>
                      <div style={{ height: "3px", background: "var(--bg-void)", borderRadius: "2px", overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${barColor}, ${barColor}88)`, borderRadius: "2px", transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-dim)", background: "var(--bg-elevated)", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "3px", height: "28px", background: "var(--teal)", borderRadius: "2px" }} />
                <div><span style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-primary)" }}>POLICY RULES</span></div>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                {auditData.business_rules && auditData.business_rules.map((rule, i) => {
                  const isViolation = rule.toUpperCase().includes("CRITICAL") || rule.toUpperCase().includes("HIGH");
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px", padding: "12px 14px", borderRadius: "6px", background: isViolation ? "rgba(255,77,109,0.06)" : "var(--bg-elevated)", border: `1px solid ${isViolation ? "rgba(255,77,109,0.2)" : "var(--border-dim)"}` }}>
                      <div style={{ flexShrink: 0, marginTop: "1px", color: isViolation ? "var(--red)" : "var(--green)", display: "flex", alignItems: "center" }}>{isViolation ? <AlertIcon /> : <CheckIcon />}</div>
                      <span style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: isViolation ? "#ffb3c0" : "var(--text-secondary)", lineHeight: 1.5 }}>{rule}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}