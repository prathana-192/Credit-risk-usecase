import React, { useState, useRef, useEffect } from "react";

// ── Icons ────────────────────────────────────────────────────────────
const SendIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const SqlIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
  </svg>
);
const TableIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/>
  </svg>
);
const ChevronIcon = ({ open }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

// ── Suggested prompts ────────────────────────────────────────────────
const SUGGESTIONS = [
  "How many customers are defaulting?",
  "What is the average credit amount by income type?",
  "Show top 10 applicants by annuity amount",
  "Count applicants by education level",
];

export default function Chatbot() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [sqlOpen, setSqlOpen] = useState(true);
  const [error, setError] = useState(null);
  
  // New State variables added for clear conversation session management
  const [clearStatus, setClearStatus] = useState("");
  
  const inputRef = useRef(null);

  const handleSearch = async (q) => {
    const question = q || query;
    if (!question.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    setSqlOpen(true);
    setClearStatus(""); // Flushes active warning banners on new execution cycles
    try {
      const res = await fetch("/api/talk-to-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const json = await res.json();
      if (json.status === "error") setError("Query compiled but returned an error. Check the SQL below.");
      setResult(json);
    } catch (err) {
      setError("Could not reach the API. Ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // New changes: Function added to trigger rolling session memory cache clearance
  const handleClearMemory = async () => {
    try {
      const res = await fetch("/api/talk-to-data/clear", { method: "POST" });
      const json = await res.json();
      if (json.status === "success") {
        setClearStatus("🧹 Conversational memory buffers flushed successfully.");
        setResult(null);
        setQuery("");
      }
    } catch (err) {
      console.error("Failed to execute data assistant session clearance.", err);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSearch(); }
  };

  const tableHeaders = result?.data?.length > 0 ? Object.keys(result.data[0]) : [];
  const rowCount = result?.data?.length || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ animation: "fadeSlideUp 0.35s ease both" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{
              fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 800,
              letterSpacing: "0.06em", color: "var(--text-primary)", margin: 0, lineHeight: 1,
            }}>
              TALK-TO-DATA
            </h1>
            <p style={{
              fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)",
              margin: "8px 0 0", letterSpacing: "0.02em",
            }}>
              Query financial metric pools in plain English — LLM converts to SQL automatically.
            </p>
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "var(--teal-dim)", border: "1px solid rgba(0,212,170,0.2)",
            padding: "6px 12px", borderRadius: "4px", alignSelf: "flex-start",
          }}>
            <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--teal)", animation: "pulseTeal 1.5s ease-in-out infinite" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-teal)", letterSpacing: "0.14em" }}>
              NL → SQL ENGINE
            </span>
          </div>
        </div>
        <div style={{ marginTop: "18px", height: "1px", background: "linear-gradient(90deg, var(--border-lit), transparent)" }} />
      </div>

      {/* ── INPUT BOX ── */}
      <div style={{
        background: "var(--bg-surface)", border: "1px solid var(--border-mid)",
        borderRadius: "8px", overflow: "hidden",
        animation: "fadeSlideUp 0.35s 0.05s ease both",
      }}>
        {/* Top label bar updated with memory button */}
        <div style={{
          padding: "10px 18px", borderBottom: "1px solid var(--border-dim)",
          background: "var(--bg-elevated)",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "3px", height: "18px", background: "var(--teal)", borderRadius: "2px" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.16em", textTransform: "uppercase" }}>
              NATURAL LANGUAGE QUERY
            </span>
          </div>

          {/* New changes: Interactive Clear Context action link element injected */}
          <button 
            onClick={handleClearMemory}
            style={{ 
              fontFamily: "var(--font-mono)", fontSize: "8.5px", color: "var(--text-amber)", 
              background: "transparent", border: "1px solid rgba(245,166,35,0.2)", 
              padding: "2px 8px", borderRadius: "3px", cursor: "pointer", transition: "all 0.15s" 
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--amber)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(245,166,35,0.2)"}
          >
            🧹 CLEAR CONTEXT BUFFER
          </button>
        </div>

        {/* Input area */}
        <div style={{ padding: "16px 18px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <textarea
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              rows={2}
              placeholder="e.g. How many customers are defaulting? What's the average loan amount by income group?"
              style={{
                width: "100%", background: "var(--bg-void)", border: "1px solid var(--border-lit)",
                borderRadius: "6px", color: "var(--text-primary)",
                fontFamily: "var(--font-body)", fontSize: "13px",
                padding: "12px 14px", outline: "none", resize: "none",
                lineHeight: 1.6, letterSpacing: "0.01em",
                transition: "border-color 0.15s",
                boxSizing: "border-box",
              }}
              onFocus={e => e.target.style.borderColor = "var(--teal)"}
              onBlur={e => e.target.style.borderColor = "var(--border-lit)"}
            />
            {/* Hint bar updated to display clearing execution state text responses */}
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", marginTop: "6px", letterSpacing: "0.1em" }}>
              <span>PRESS ENTER TO EXECUTE · SHIFT+ENTER FOR NEWLINE</span>
              {clearStatus && <span style={{ color: "var(--teal)", fontWeight: 600 }}>{clearStatus}</span>}
            </div>
          </div>

          {/* Send button */}
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: 700,
              letterSpacing: "0.14em", textTransform: "uppercase",
              padding: "12px 18px", borderRadius: "6px", border: "none",
              background: loading || !query.trim() ? "var(--bg-hover)" : "var(--teal)",
              color: loading || !query.trim() ? "var(--text-muted)" : "#080b12",
              cursor: loading || !query.trim() ? "not-allowed" : "pointer",
              transition: "all 0.15s ease",
              boxShadow: !loading && query.trim() ? "0 0 20px rgba(0,212,170,0.3)" : "none",
              flexShrink: 0, alignSelf: "flex-start",
            }}
          >
            {loading ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                style={{ animation: "spin 1s linear infinite" }}>
                <path d="M21 12a9 9 0 11-6.219-8.56"/>
              </svg>
            ) : <SendIcon />}
            {loading ? "RUNNING" : "EXECUTE"}
          </button>
        </div>

        {/* Suggested queries */}
        <div style={{ padding: "0 18px 16px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.12em", alignSelf: "center", marginRight: "2px" }}>
            QUICK:
          </span>
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => { setQuery(s); handleSearch(s); }} style={{
              fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.06em",
              color: "var(--text-secondary)", background: "var(--bg-elevated)",
              border: "1px solid var(--border-mid)", padding: "4px 10px", borderRadius: "3px",
              cursor: "pointer", transition: "all 0.15s",
            }}
              onMouseEnter={e => { e.target.style.borderColor = "var(--teal)"; e.target.style.color = "var(--text-teal)"; }}
              onMouseLeave={e => { e.target.style.borderColor = "var(--border-mid)"; e.target.style.color = "var(--text-secondary)"; }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ── LOADING STATE ── */}
      {loading && (
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-mid)",
          borderRadius: "8px", padding: "28px",
          display: "flex", alignItems: "center", gap: "16px",
        }}>
          <div style={{ display: "flex", gap: "5px" }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: "6px", height: "6px", borderRadius: "50%", background: "var(--teal)",
                animation: `bounce 0.8s ${i * 0.15}s ease-in-out infinite`,
              }} />
            ))}
          </div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.1em" }}>
            PARSING QUERY · GENERATING SQL · EXECUTING AGAINST DATA POOL…
          </span>
        </div>
      )}

      {/* ── ERROR ── */}
      {error && !loading && (
        <div style={{
          background: "rgba(255,77,109,0.06)", border: "1px solid rgba(255,77,109,0.2)",
          borderRadius: "8px", padding: "14px 18px",
          fontFamily: "var(--font-mono)", fontSize: "11px", color: "#ffb3c0", letterSpacing: "0.06em",
        }}>
          ⚠ {error}
        </div>
      )}

      {/* ── RESULTS ── */}
      {result && !loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", animation: "fadeSlideUp 0.4s ease both" }}>

          {/* ── NEW CHANGES: CONVERSATIONAL NARRATIVE RATIONALE EXPLANATION CARD BLOCK ── */}
          {result.rationale && (
            <div style={{ 
              background: "var(--bg-surface)", border: "1px solid var(--border-mid)", 
              borderLeft: "3px solid var(--teal)", borderRadius: "8px", padding: "16px 20px" 
            }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "8.5px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
                Executive Insight Summary
              </span>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "13px", fontStyle: "italic", color: "var(--text-primary)", margin: "6px 0 0", lineHeight: 1.5 }}>
                " {result.rationale} "
              </p>
            </div>
          )}

          {/* ── SQL PANEL ── */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", overflow: "hidden" }}>
            {/* Collapsible header */}
            <button
              onClick={() => setSqlOpen(o => !o)}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 20px", background: "var(--bg-elevated)", border: "none",
                borderBottom: sqlOpen ? "1px solid var(--border-dim)" : "none",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "3px", height: "18px", background: "var(--amber)", borderRadius: "2px" }} />
                <SqlIcon style={{ color: "var(--amber)" }} />
                <span style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", color: "var(--text-primary)" }}>
                  GENERATED SQL
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--amber)",
                  background: "var(--amber-dim)", border: "1px solid rgba(245,166,35,0.2)",
                  padding: "2px 7px", borderRadius: "2px", letterSpacing: "0.1em",
                }}>AUTO-COMPILED</span>
              </div>
              <ChevronIcon open={sqlOpen} />
            </button>

            {sqlOpen && (
              <div style={{ padding: "16px 20px" }}>
                <pre style={{
                  fontFamily: "var(--font-mono)", fontSize: "12px", lineHeight: 1.7,
                  color: "#7dd3fc", background: "var(--bg-void)",
                  padding: "16px", borderRadius: "6px",
                  border: "1px solid var(--border-mid)",
                  overflowX: "auto", margin: 0,
                  whiteSpace: "pre-wrap", wordBreak: "break-all",
                }}>
                  {result.sql}
                </pre>
              </div>
            )}
          </div>

          {/* ── DATA TABLE ── */}
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-mid)", borderRadius: "8px", overflow: "hidden" }}>
            {/* Table header */}
            <div style={{
              padding: "14px 20px", background: "var(--bg-elevated)",
              borderBottom: "1px solid var(--border-dim)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "3px", height: "18px", background: "var(--teal)", borderRadius: "2px" }} />
                <TableIcon />
                <span style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", color: "var(--text-primary)" }}>
                  QUERY RESULTS
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)", letterSpacing: "0.12em" }}>
                  {tableHeaders.length} COLS
                </span>
                <div style={{ width: "1px", height: "12px", background: "var(--border-mid)" }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-teal)", letterSpacing: "0.12em" }}>
                  {rowCount} ROWS
                </span>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: "auto", maxHeight: "420px", overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead style={{ position: "sticky", top: 0, zIndex: 2 }}>
                  <tr style={{ background: "var(--bg-void)" }}>
                    <th style={{
                      padding: "8px 16px", width: "40px",
                      fontFamily: "var(--font-mono)", fontSize: "9px",
                      color: "var(--text-muted)", letterSpacing: "0.1em",
                      borderBottom: "1px solid var(--border-mid)",
                      textAlign: "center",
                    }}>#</th>
                    {tableHeaders.map(h => (
                      <th key={h} style={{
                        padding: "10px 16px",
                        fontFamily: "var(--font-mono)", fontSize: "9px",
                        color: "var(--text-muted)", letterSpacing: "0.14em", textTransform: "uppercase",
                        borderBottom: "1px solid var(--border-mid)",
                        textAlign: "left", whiteSpace: "nowrap",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rowCount === 0 ? (
                    <tr>
                      <td colSpan={tableHeaders.length + 1} style={{
                        padding: "40px", textAlign: "center",
                        fontFamily: "var(--font-mono)", fontSize: "11px",
                        color: "var(--text-muted)", letterSpacing: "0.1em",
                      }}>
                        QUERY EXECUTED · ZERO ROWS RETURNED
                      </td>
                    </tr>
                  ) : (
                    result.data.map((row, i) => (
                      <tr key={i} style={{
                        borderBottom: "1px solid var(--border-dim)",
                        background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)",
                        transition: "background 0.1s",
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                        onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)"}
                      >
                        <td style={{
                          padding: "8px 16px", textAlign: "center",
                          fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-muted)",
                        }} Mentioned IDs>{i + 1}</td>
                        {tableHeaders.map(col => {
                          const cell = row[col];
                          const isNum = typeof cell === "number";
                          return (
                            <td key={col} style={{
                              padding: "10px 16px",
                              fontFamily: "var(--font-mono)", fontSize: "11px",
                              color: isNum ? "var(--text-teal)" : "var(--text-primary)",
                              letterSpacing: "0.02em",
                              whiteSpace: "nowrap",
                            }}>
                              {isNum && !Number.isInteger(cell) ? cell.toFixed(2) : String(cell ?? "—")}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); opacity: 0.4; } 50% { transform: translateY(-6px); opacity: 1; } }
        @keyframes pulseTeal { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}