import sys
from pathlib import Path

# Allow `python src/ui/app.py` from the project root (adds repo root to sys.path)
_PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(_PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT))
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

import json
import os
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.explainabilty.shap_explainer import CreditRiskExplainer
from src.rules.rule_engine import CreditRuleEngine
from src.talk_to_data.query_runner import CreditDataAssistant

app = FastAPI(title="NEOSTATS AI Credit Risk Intelligence Platform API")

# Allow your React application (running on Vite's default port 5173 or 3000) to fetch data safely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    explainer = CreditRiskExplainer()
    rule_engine = CreditRuleEngine()
    assistant = CreditDataAssistant()
except Exception as e:
    print(f"⚠️ Initialization Error: {e}")

DATA_DIR = _PROJECT_ROOT / "data"
TRAIN_DATA_PATH = DATA_DIR / "processed_train.csv"
cached_ids = []
if TRAIN_DATA_PATH.exists():
    df_ids = pd.read_csv(str(TRAIN_DATA_PATH), usecols=['SK_ID_CURR'], nrows=500)
    cached_ids = df_ids['SK_ID_CURR'].tolist()

def _json_safe(value):
    """Convert numpy/pandas scalars to native Python types for FastAPI JSON responses."""
    if isinstance(value, dict):
        return {k: _json_safe(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_json_safe(v) for v in value]
    if isinstance(value, (np.floating, np.integer)):
        return value.item()
    if isinstance(value, np.ndarray):
        return value.tolist()
    if isinstance(value, pd.Series):
        return _json_safe(value.to_dict())
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return None
    try:
        if pd.isna(value):
            return None
    except (TypeError, ValueError):
        pass
    return value


class QueryRequest(BaseModel):
    question: str

# ── NEW CHANGES: UPDATED SIMULATION SCHEMA TO GRAB REAL FINANCIAL VARIABLES ──
class SimulationOverrides(BaseModel):
    annual_income: float
    requested_credit: float
    external_bureau_score: float
    historical_missed_payments: int

class UnderwriteRequest(BaseModel):
    client_id: int | None = None
    overrides: SimulationOverrides | None = None

@app.get("/api/applicants")
def get_applicant_ids():
    return {"status": "success", "data": cached_ids}

@app.post("/api/underwrite")
def run_underwrite_audit(payload: UnderwriteRequest):
    if not os.path.exists(TRAIN_DATA_PATH):
        raise HTTPException(status_code=500, detail="Processed training dataset missing.")
    
    df = pd.read_csv(TRAIN_DATA_PATH)
    
    # ── CHECK IF INTERACTIVE MANUAL OVERRIDES MODE IS ACTIVE ──
    if payload.overrides is not None:
        print("🛠️ Financial Profiler Sandbox Active. Computing dynamic feature transformations...")
        base_row = df.head(1)
        applicant_features = base_row.drop(columns=['SK_ID_CURR', 'TARGET']).copy()
        
        # DYNAMIC RATIO TRANSFORMATIONS FROM INTUITIVE INPUT SLIDERS
        # 1. Map external score directly across your bureau fields
        applicant_features['EXT_SOURCE_3'] = payload.overrides.external_bureau_score
        applicant_features['EXT_SOURCE_2'] = payload.overrides.external_bureau_score
        
        # 2. Derive your custom calculated CREDIT_INCOME_PERCENT risk ratio
        if payload.overrides.annual_income > 0:
            applicant_features['CREDIT_INCOME_PERCENT'] = payload.overrides.requested_credit / payload.overrides.annual_income
            applicant_features['AMT_INCOME_TOTAL'] = payload.overrides.annual_income
            applicant_features['AMT_CREDIT'] = payload.overrides.requested_credit
        else:
            applicant_features['CREDIT_INCOME_PERCENT'] = 4.5  # Safe threshold boundary fallback
            
        # 3. Translate historical payment behavioral anomalies
        applicant_features['AVG_DAYS_LATE'] = float(payload.overrides.historical_missed_payments * 3.5) # Assuming average 3.5 days latency per missed payment milestone
        
    else:
        # Fall back to standard database client profiling extraction
        if not payload.client_id:
            raise HTTPException(status_code=400, detail="Missing client_id for system query database pull.")
            
        applicant_row = df[df['SK_ID_CURR'] == payload.client_id]
        if applicant_row.empty:
            raise HTTPException(status_code=404, detail="Applicant ID not found.")
        applicant_features = applicant_row.drop(columns=['SK_ID_CURR', 'TARGET'])
    
    # Execute Explainable AI and Rule Frameworks exactly as originally specified
    explanation = explainer.explain_instance(applicant_features)
    prob = float(explanation["default_probability"])
    
    applicant_dict = applicant_features.iloc[0].to_dict()
    
    # ── PASS THE PEAK F1-OPTIMIZED 15.00% THRESHOLD TO THE ENGINE ──
    decision = rule_engine.evaluate_policy_rules(applicant_dict, prob, optimized_base_threshold=0.1500)
    top_drivers_list = _json_safe(explanation["top_drivers"].to_dict(orient="records"))
    
    # Extract the name from your explainer model metadata natively
    active_model = "XGBoost (Champion)"
    if hasattr(explainer, "model") and explainer.model.__class__.__name__ == "LGBMClassifier":
        active_model = "LightGBM Ensemble"
    elif hasattr(explainer, "model") and explainer.model.__class__.__name__ == "RandomForestClassifier":
        active_model = "Random Forest"
        
    # ── GENERATE PLAIN-ENGLISH NARRATIVES & DYNAMIC HEATMAP METRICS ──
    narratives = []
    heatmap_data = []
    
    # Total absolute sum to calculate relative percentages for the custom panel heatmap
    total_abs_shap = sum(abs(d['SHAP_Value']) for d in top_drivers_list) or 1
    
    for driver in top_drivers_list:
        feat_name = driver["Feature"]
        val = float(driver["SHAP_Value"])
        is_risk_up = val > 0
        
        # Calculate dynamic percentage attribution for the frontend heatmap
        relative_importance = round((abs(val) / total_abs_shap) * 100)
        
        friendly_names = {
            "EXT_SOURCE_3": "External Credit Bureau Rating Source 3",
            "EXT_SOURCE_2": "Alternative Credit Agency Score 2",
            "EXT_SOURCE_1": "Primary Credit Bureau Bureau Rating 1",
            "CREDIT_INCOME_PERCENT": "Requested Credit-to-Income Leverage Ratio",
            "ANNUITY_INCOME_PERCENT": "Annuity Obligation out of Monthly Income",
            "DAYS_BIRTH_YEARS": "Applicant Age Matrix Profile",
            "AVG_DAYS_LATE": "Historical Installment Repayment Latency Overdue Counter",
            "AVG_PAYMENT_MISMATCH": "Annuity Payment Deficit Mismatch Shortfall"
        }
        
        readable_name = friendly_names.get(feat_name, feat_name)
        
        if is_risk_up:
            impact_text = f"🛑 INCREASED default risk by {abs(val*100):.2f}%. This indicates a negative trend in the applicant's profile (e.g., lower credit scores, higher debt leverage, or history of late payments)."
        else:
            impact_text = f"✅ DECREASED default risk by {abs(val*100):.2f}%. This acts as a positive indicator, demonstrating financial stability or clean history in this area."
            
        narratives.append({
            "Feature": readable_name,
            "RawFeatureCode": feat_name,
            "SHAP_Value": val,
            "Interpretation": impact_text
        })
        
        heatmap_data.append({
            "name": friendly_names.get(feat_name, friendly_names.get(feat_name, feat_name)),
            "pct": max(relative_importance, 5), # Ensure a visible bar minimum on screen layout
            "threshold": f"Enforced Value: {applicant_dict.get(feat_name, 0):.2f}"
        })
    
    if decision['risk_band'] == "HIGH RISK":
        conclusion_summary = "CRITICAL INSIGHT: This applicant is classified as HIGH RISK because cumulative negative indicators outweigh the positive ones. The low external credit bureau scores or high leverage ratios create a high statistical probability of non-payment, triggering a mandatory policy decline or manual audit review."
    elif decision['risk_band'] == "MEDIUM RISK":
        conclusion_summary = "ATTENTION REQUIRED: This applicant presents moderate risks. While some financial indicators are stable, specific variations require a manual review before approval can be granted."
    else:
        conclusion_summary = "APPROVAL SUGGESTED: This applicant complies cleanly with target risk parameters. Positive metrics outpace potential vulnerabilities, qualifying the account for automated approval processing."

    # EXTRACT DERIVED COMPARATIVE NUMBERS OUT OF THE MASTER applicant_dict RECORD
    extracted_leverage = float(applicant_dict.get('CREDIT_INCOME_PERCENT', 0.0))
    extracted_bureau   = float(applicant_dict.get('EXT_SOURCE_3', 0.0))
    extracted_latency  = float(applicant_dict.get('AVG_DAYS_LATE', 0.0))

    return _json_safe({
        "status": "success",
        "risk_score": decision["risk_score"],
        "risk_band": decision["risk_band"],
        "policy_action": decision["policy_action"],
        "business_rules": decision["business_rules"],
        "top_drivers": narratives,
        "heatmap": heatmap_data,
        "derived_leverage": round(extracted_leverage, 2),
        "derived_bureau": round(extracted_bureau, 2),
        "derived_latency": round(extracted_latency, 2),
        "text_conclusion": conclusion_summary,
        "model_name": active_model,
    })

@app.post("/api/talk-to-data/clear")
def clear_chatbot_session_memory():
    """Flushes the sliding memory context array cache buffer for the data bot helper."""
    try:
        assistant.flush_session_memory()
        return {"status": "success", "message": "Conversational memory trace logs flushed cleanly."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/talk-to-data")
def talk_to_data(payload: QueryRequest):
    res_df, sql_statement, business_rationale = assistant.ask_database(payload.question)
    if res_df is not None:
        return _json_safe({
            "status": "success",
            "sql": sql_statement,
            "data": res_df.to_dict(orient="records"),
            "rationale": business_rationale,
        })
    return {"status": "error", "sql": sql_statement, "data": [], "rationale": business_rationale}
    
@app.get("/api/eda-insights")
def get_eda_insights():
    """Serves the statistical dataset distributions cleanly."""
    cache_path = DATA_DIR / "eda_cache.json"
    
    if not cache_path.exists():
        raise HTTPException(status_code=404, detail="EDA cache file missing.")
        
    with open(cache_path, "r", encoding="utf-8") as f:
        insights_payload = json.load(f)
        
    # We safely removed the manual list loop injection here since dashboard.jsx 
    # now reads the production XGBoost metrics straight out of its component framework cells!
    return insights_payload


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.ui.app:app", host="0.0.0.0", port=8501, reload=True)