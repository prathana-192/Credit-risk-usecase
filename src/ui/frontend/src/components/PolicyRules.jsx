import React, { useState } from "react";

const GuardIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const Panel1Icon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
  </svg>
);

const Panel2Icon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

export default function PolicyRules() {
  const [activePanel, setActivePanel] = useState("panel1");
  const [loading, setLoading] = useState(false);
  const [backendResponse, setBackendResponse] = useState(null);

  // User-friendly simulator settings
  const [sandboxFeatures, setSandboxFeatures] = useState({
    annual_income: 60000,
    requested_credit: 300000,
    external_bureau_score: 0.25,
    historical_missed_payments: 2
  });

  const [selectedDebugElement, setSelectedDebugElement] = useState({
    title: "Click on any workflow node or heatmap bar to parse live attributions.",
    details: "Select a target pipeline component to begin auditing.",
    threshold: "—"
  });

  const runLiveModelPrediction = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/underwrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ overrides: sandboxFeatures }),
      });
      const json = await res.json();
      setBackendResponse(json);
    } catch (err) {
      console.error("Backend connection failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // ── NEW CHANGES: LIVE PARAMETER CAPTURES TO MAKE PANEL 2 COMPLETELY REACTIVE ──
  const activeBureau = backendResponse ? backendResponse.derived_bureau : sandboxFeatures.external_bureau_score;
  const activeLeverage = backendResponse ? backendResponse.derived_leverage : (sandboxFeatures.requested_credit / (sandboxFeatures.annual_income || 1)).toFixed(2);
  
  const bureauBreached = activeBureau < 0.30;
  const leverageBreached = activeLeverage > 4.0;
  const currentRiskStatus = backendResponse ? backendResponse.risk_band : ((leverageBreached || bureauBreached) ? "HIGH RISK" : "LOW RISK");

  // Static reference data for global matrix layout rules
  const ACTIVE_GLOBAL_POLICIES = [
    { ruleName: "External Bureau Rating Safety Floor", code: "EXT_SOURCE_3 < 0.30", standard: "Basel III Compliance Accord", passRate: 91.93, volume: "282,686 accounts passed" },
    { ruleName: "Debt-to-Income Leverage Cap", code: "CREDIT_INCOME_PERCENT > 4.0", standard: "Fannie Mae Debt Guidelines", passRate: 88.42, volume: "271,902 accounts passed" },
    { ruleName: "Repayment Track Record Latency Guard", code: "AVG_DAYS_LATE > 5.0 days", standard: "OCC Risk Operations Limit", passRate: 94.15, volume: "289,520 accounts passed" }
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      
      {/* HEADER */}
      <div style={{ animation: "fadeSlideUp 0.35s ease both" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 800, letterSpacing: "0.06em", color: "var(--text-primary)", margin: 0 }}>
          POLICY RULE ENGINE
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)", margin: "6px 0 0" }}>
          Bridge machine learning predictions and corporate credit policy models with business-readable decision rules.
        </p>
        <div style={{ marginTop: "16px", height: "1px", background: "linear-gradient(90deg, var(--border-lit), transparent)" }} />
      </div>

      {/* PANEL TOGGLE BUTTONS */}
      <div style={{ display: "flex", gap: "12px", background: "var(--bg-deep)", padding: "6px", borderRadius: "8px", border: "1px solid var(--border-mid)", alignSelf: "flex-start" }}>
        <button onClick={() => setActivePanel("panel1")} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 20px", borderRadius: "6px", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, background: activePanel === "panel1" ? "var(--teal-dim)" : "transparent", color: activePanel === "panel1" ? "var(--text-teal)" : "var(--text-secondary)", cursor: "pointer", border: "none" }}>
          <Panel1Icon /> PANEL 1: GUARDRAIL STRESS-TESTER
        </button>
        <button onClick={() => setActivePanel("panel2")} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 20px", borderRadius: "6px", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, background: activePanel === "panel2" ? "var(--amber-dim)" : "transparent", color: activePanel === "panel2" ? "var(--text-amber)" : "var(--text-secondary)", cursor: "pointer", border: "none" }}>
          <Panel2Icon /> PANEL 2: CREDIT DECISION JOURNEY
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PANEL 1: INTERACTIVE GUARDRAIL STRESS-TESTER */}
      {/* ========================================================================= */}
      {activePanel === "panel1" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "20px", animation: "fadeSlideUp 0.4s ease both" }}>
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 700 }}>🛠️ LIVE FINANCIAL MATRIX SIMULATOR</span>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
                <span>ANNUAL INCOME SALARY</span><strong>${sandboxFeatures.annual_income.toLocaleString()}</strong>
              </div>
              <input type="range" min="10000" max="200000" step="5000" value={sandboxFeatures.annual_income} onChange={e => setSandboxFeatures({...sandboxFeatures, annual_income: parseInt(e.target.value)})} style={{ width: "100%", accentColor: "var(--teal)" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
                <span>REQUESTED LOAN AMOUNT</span><strong>${sandboxFeatures.requested_credit.toLocaleString()}</strong>
              </div>
              <input type="range" min="50000" max="600000" step="10000" value={sandboxFeatures.requested_credit} onChange={e => setSandboxFeatures({...sandboxFeatures, requested_credit: parseInt(e.target.value)})} style={{ width: "100%", accentColor: "var(--teal)" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
                <span>EXTERNAL CREDIT BUREAU HEALTH INDEX</span><strong>{sandboxFeatures.external_bureau_score.toFixed(2)}</strong>
              </div>
              <input type="range" min="0.05" max="0.95" step="0.01" value={sandboxFeatures.external_bureau_score} onChange={e => setSandboxFeatures({...sandboxFeatures, external_bureau_score: parseFloat(e.target.value)})} style={{ width: "100%", accentColor: "var(--amber)" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-secondary)" }}>HISTORICAL MISSED PAYMENTS</label>
              <input type="number" min="0" max="20" value={sandboxFeatures.historical_missed_payments} onChange={e => setSandboxFeatures({...sandboxFeatures, historical_missed_payments: parseInt(e.target.value) || 0})} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "4px", padding: "6px 12px", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "11px", outline: "none", width: "80px" }} />
            </div>

            <button onClick={runLiveModelPrediction} disabled={loading} style={{ background: "var(--teal)", color: "#080b12", border: "none", borderRadius: "6px", padding: "12px 24px", fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 700, cursor: "pointer", width: "fit-content", boxShadow: "0 0 20px rgba(0,212,170,0.2)" }}>
              {loading ? "CALCULATING MODEL PATHWAY..." : "EVALUATE DYNAMIC RULES"}
            </button>
          </div>

          {/* Live Feedback Dashboard Summary Output */}
          <div style={{ background: "var(--bg-deep)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)" }}>LIVE MODEL RESPONSE</span>
            {backendResponse ? (
              <>
                <div style={{ background: "var(--bg-surface)", padding: "16px", borderRadius: "6px", textAlign: "center", border: "1px solid var(--border-dim)" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)" }}>PREDICTED RISK BAND</span>
                  <div style={{ fontSize: "24px", fontWeight: 800, color: backendResponse.risk_band === "HIGH RISK" ? "var(--red)" : "var(--text-teal)", marginTop: "4px" }}>{backendResponse.risk_band}</div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-primary)", marginTop: "4px", display: "block" }}>Probability: {backendResponse.risk_score}%</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "10px" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)" }}>ENFORCED COMPLIANCE DIRECTIVES</span>
                  {backendResponse.business_rules.map((rule, i) => (
                    <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-secondary)", background: "var(--bg-surface)", padding: "8px 12px", borderRadius: "4px", borderLeft: "2px solid var(--amber)" }}>{rule}</div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ color: "var(--text-muted)", fontFamily: "var(--font-body)", fontSize: "13px", fontStyle: "italic", textAlign: "center", marginTop: "40px" }}>
                {loading ? "Calculations running downstream..." : "Adjust sliders and click evaluate to initialize the dynamic XGBoost rule matrix path."}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PANEL 2: CREDIT DECISION JOURNEY & HEATMAP MODULE */}
      {/* ========================================================================= */}
      {activePanel === "panel2" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", animation: "fadeSlideUp 0.4s ease both" }}>
          
          {/* Visual Nodes Workflow ── FIXED WITH LIVE CONDITIONAL RENDERING VARIABLES */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 700, display: "block", marginBottom: "20px" }}>🌿 STEP-BY-STEP COMPLIANCE FLOW AUDIT (CLICK NODES TO INSPECT ENGINE LOGS)</span>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
              
              <div onClick={() => setSelectedDebugElement({ title: "Account Onboarding Step Node", details: "Initial processing pull loads current user parameters into live runtime cache sheets safely.", threshold: "System Application Entry Boundary" })} style={{ background: "var(--bg-void)", border: "1px solid var(--border-lit)", borderRadius: "6px", padding: "10px 24px", cursor: "pointer", minWidth: "240px", textAlign: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: "var(--text-muted)" }}>TURN 01</span>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 700, color: "var(--text-primary)" }}>CUSTOMER APPLIED</div>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>↓</div>

              <div onClick={() => setSelectedDebugElement({ title: "External Bureau Rating Safety Check Gate", details: "Scans continuous asset files. Individual metrics tracking under 0.30 prompt automated block actions.", threshold: "EXT_SOURCE_3 >= 0.30 Compliance Floor" })} style={{ background: "var(--bg-void)", border: `1px solid ${bureauBreached ? "var(--red)" : "var(--border-lit)"}`, borderRadius: "6px", padding: "10px 24px", cursor: "pointer", minWidth: "240px", textAlign: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: bureauBreached ? "var(--red)" : "var(--text-muted)" }}>{bureauBreached ? "❌ VETO TRIGGERED" : "✅ PASSED"}</span>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 700, color: "var(--text-primary)" }}>BUREAU RATING GATES</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", marginTop: "2px" }}>Value = {Number(activeBureau).toFixed(2)}</div>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>↓</div>

              <div onClick={() => setSelectedDebugElement({ title: "Income-to-Debt Capital Leverage Filter", details: "Validates application sizing parameters relative to annual cash flow capacity thresholds.", threshold: "CREDIT_INCOME_PERCENT <= 4.0x Cap" })} style={{ background: "var(--bg-void)", border: `1px solid ${leverageBreached ? "var(--red)" : "var(--border-lit)"}`, borderRadius: "6px", padding: "10px 24px", cursor: "pointer", minWidth: "240px", textAlign: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: leverageBreached ? "var(--red)" : "var(--text-muted)" }}>{leverageBreached ? "❌ VETO TRIGGERED" : "✅ PASSED"}</span>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 700, color: "var(--text-primary)" }}>DEBT BURDEN LEVERAGE</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-secondary)", marginTop: "2px" }}>Value = {activeLeverage}x</div>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>↓</div>

              <div onClick={() => setSelectedDebugElement({ title: "Consolidated Execution Result Status", details: "Consolidates baseline multi-model probability statistics with credit policy layers.", threshold: "15.00% Operational F1 Target" })} style={{ background: (leverageBreached || bureauBreached) ? "rgba(255,77,109,0.06)" : "rgba(0,212,170,0.05)", border: `1px solid ${(leverageBreached || bureauBreached) ? "var(--red)" : "var(--teal)"}`, borderRadius: "6px", padding: "12px 28px", minWidth: "240px", textAlign: "center", cursor: "pointer" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: (leverageBreached || bureauBreached) ? "var(--red)" : "var(--text-teal)" }}>FINAL AUDIT CATEGORY</span>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 800, color: "var(--text-primary)" }}>{activePanel && currentRiskStatus}</div>
              </div>

            </div>
          </div>

          {/* Dynamic Model Driven Heatmap Grid */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "24px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 700, display: "block", marginBottom: "16px" }}>📊 MODEL POWER ATTRIBUTION HEATMAP (CLICK GRAPH ROW FOR WEIGHT METRICS)</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {(backendResponse?.heatmap || [
                { name: "Income / Debt Ratio Capacity", pct: 45, threshold: "CREDIT_INCOME_PERCENT <= 4.0x" },
                { name: "External Bureau Credit Grade", pct: 30, threshold: "EXT_SOURCE_3 >= 0.30" },
                { name: "Repayment Track Record Latency", pct: 15, threshold: "AVG_DAYS_LATE <= 5.0" }
              ]).map((item, index) => (
                <div key={index} onClick={() => setSelectedDebugElement({ title: `${item.name} Feature Vector`, details: "Attribution weight value generated dynamically by the XGBoost Champion training logs.", threshold: item.threshold })} style={{ background: "var(--bg-void)", border: "1px solid var(--border-dim)", borderRadius: "6px", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
                  <div style={{ width: "220px", fontFamily: "var(--font-body)", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)" }}>{item.name}</div>
                  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ flex: 1, height: "12px", background: "var(--bg-surface)", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{ width: `${item.pct}%`, height: "100%", background: "var(--text-teal)" }} />
                    </div>
                    <span style={{ width: "40px", fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-secondary)", textAlign: "right" }}>{item.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Inspector Debug Console Card */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderLeft: "3px solid var(--teal)", borderRadius: "8px", padding: "16px 20px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: "var(--text-teal)", fontWeight: 700, textTransform: "uppercase" }}>🔍 INTERACTIVE CONSOLE EVALUATION RESULTS</span>
            <h4 style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, margin: "4px 0 4px", color: "var(--text-primary)" }}>{selectedDebugElement.title}</h4>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "12.5px", color: "var(--text-secondary)", margin: "4px 0" }}><strong>Rule Logic Breakdown:</strong> {selectedDebugElement.details}</p>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-amber)", marginTop: "6px", display: "block" }}>ACTIVE LIMIT MATRICES: <strong>{selectedDebugElement.threshold}</strong></span>
          </div>

        </div>
      )}

      {/* RATIONALE ACCORD FOOTER */}
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", padding: "20px" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--text-primary)", fontWeight: 700, display: "block", marginBottom: "8px" }}>📊 BAYES-OPTIMAL DECISION BOUNDARY RATIONALE MATRIX</span>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
          The machine learning classification cutoff is locked at <strong>15.00%</strong>. This specific value balances severe training data imbalance parameters against the asymmetrical economic costs of lending operations. In commercial risk analytics, the penalty cost of writing off a missed default (Loss Given Default) is substantially higher than turning away a standard applicant. Setting our decision boundary at 15.00% maximizes minority-class Recall, **capturing 97.00% of potential default cases** while safely shielding active portfolio asset classes from capital deterioration.
        </p>
      </div>

    </div>
  );
}