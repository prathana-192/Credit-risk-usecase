import os
import joblib
import pandas as pd

class CreditRuleEngine:
    def __init__(self):
        """
        Initializes the rule engine by loading the optimized model classification threshold.
        """
        threshold_path = "models/optimal_threshold.pkl"
        if os.path.exists(threshold_path):
            self.threshold = joblib.load(threshold_path)
            print(f"⚖️ Rule Engine loaded with operational decision threshold: {self.threshold:.4f}")
        else:
            # Fallback threshold based on our machine learning validation findings
            self.threshold = 0.1026
            print(f"⚠️ Warning: Optimal threshold artifact missing. Using fallback: {self.threshold:.4f}")

    def evaluate_policy_rules(self, applicant_row, default_proba, optimized_base_threshold=0.1500):
        """
        Evaluates an applicant profile against hard risk thresholds to return 
        unambiguous, business-readable decision rules.
        """
        rules_triggered = []
        
        # Use the passed optimization threshold value dynamically (falls back to 0.1500)
        current_cutoff = optimized_base_threshold if optimized_base_threshold is not None else self.threshold
        
        # Rule 1: External Credit Rating Score Check
        if applicant_row.get('EXT_SOURCE_3', 1.0) < 0.3:
            rules_triggered.append("CRITICAL: External Credit Bureau Bureau Score 3 is critically low (< 0.3).")
        if applicant_row.get('EXT_SOURCE_2', 1.0) < 0.3:
            rules_triggered.append("CRITICAL: External Credit Bureau Score 2 is critically low (< 0.3).")

        # Rule 2: Debt-to-Income / Leverage Check
        if applicant_row.get('CREDIT_INCOME_PERCENT', 0.0) > 4.0:
            rules_triggered.append("HIGH LEVERAGE: Requested loan amount exceeds 400% of applicant's annual income.")

        # Rule 3: Repayment Track Record Check
        if applicant_row.get('AVG_DAYS_LATE', 0.0) > 5.0:
            rules_triggered.append("DELINQUENCY RISK: Past installment records show a history of late payments (> 5 days average).")

        # ── UPDATED DYNAMIC RISK BANDING BASED ON THE 15.00% OPTIMIZED MARGINS ──
        if default_proba >= current_cutoff * 1.5:
            risk_band = "HIGH RISK"
            policy_action = "REJECT / MANUAL AUDIT REQUIRED"
        elif default_proba >= current_cutoff:
            risk_band = "MEDIUM RISK"
            policy_action = "MANUAL REVIEW REQUIRED"
        else:
            risk_band = "LOW RISK"
            policy_action = "AUTOMATED APPROVAL"

        if not rules_triggered:
            rules_triggered.append("Applicant complies cleanly with all primary credit risk criteria thresholds.")

        return {
            "risk_score": round(float(default_proba) * 100, 2),
            "risk_band": risk_band,
            "policy_action": policy_action,
            "business_rules": rules_triggered,
        }

if __name__ == "__main__":
    print("🧪 Testing Credit Policy Rule Engine...")
    
    # Simulate a sample risky applicant row
    mock_applicant = {
        'EXT_SOURCE_3': 0.18,
        'EXT_SOURCE_2': 0.45,
        'CREDIT_INCOME_PERCENT': 5.2,
        'AVG_DAYS_LATE': 12.0
    }
    
    # Assume the model output a high risk probability for this profile
    simulated_probability = 0.245
    
    engine = CreditRuleEngine()
    decision = engine.evaluate_policy_rules(mock_applicant, simulated_probability)
    
    print(f"\n🔮 Risk Score Evaluated : {decision['risk_score']}%")
    print(f"🏷️ Risk Category Band   : {decision['risk_band']}")
    print(f"🛡️ Policy Action Step   : {decision['policy_action']}")
    print("\n📋 Triggered Business Decision Rules:")
    for rule in decision['business_rules']:
        print(f" 🚫 {rule}")