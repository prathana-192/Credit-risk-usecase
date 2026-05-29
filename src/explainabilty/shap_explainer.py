import os
import joblib
import pandas as pd
import shap
import numpy as np

class CreditRiskExplainer:
    def __init__(self):
        """
        Initializes the explainer by loading the trained best model 
        and the feature schema matching artifact.
        """
        model_path = "models/credit_risk_best_model.pkl"
        features_path = "models/model_features.pkl"
        
        if not os.path.exists(model_path) or not os.path.exists(features_path):
            raise FileNotFoundError("❌ Missing trained model artifacts. Please run train.py first.")
            
        self.model = joblib.load(model_path)
        self.feature_names = joblib.load(features_path)
        
        # Initialize a SHAP tree explainer optimized for tree-based models (LightGBM/Decision Trees)
        print("🔍 Initializing SHAP TreeExplainer engine...")
        self.explainer = shap.TreeExplainer(self.model)

    def explain_instance(self, instance_df):
        """
        Generates local explanation metrics for a single specific applicant.
        """
        # Ensure the incoming features are aligned exactly with the model training schema
        instance_df = instance_df[self.feature_names]
        
        # Calculate local SHAP values for this individual record
        shap_values = self.explainer(instance_df)
        
        # Extract probabilities for context mapping
        # Handles both sklearn DecisionTree and LightGBM output formats securely
        if hasattr(self.model, "predict_proba"):
            prob = self.model.predict_proba(instance_df)[0][1]
        else:
            prob = self.model.predict(instance_df)[0]
            
        # Extract base value (expected value) and individual feature contributions
        # If binary classification output is multi-dimensional, isolate the default class (index 1)
        if len(shap_values.values.shape) == 3:
            feature_contributions = shap_values.values[0, :, 1]
            base_value = shap_values.base_values[0][1]
        else:
            feature_contributions = shap_values.values[0]
            base_value = shap_values.base_values[0]

        # Pair feature names with their exact SHAP contribution impact values
        explanation_df = pd.DataFrame({
            'Feature': self.feature_names,
            'SHAP_Value': feature_contributions,
            'Absolute_Impact': np.abs(feature_contributions)
        })
        
        # Sort features to isolate the top drivers pushing risk higher or lower
        explanation_df = explanation_df.sort_values(by='Absolute_Impact', ascending=False).reset_index(drop=True)
        
        return {
            "default_probability": float(prob),
            "base_value": float(base_value),
            "top_drivers": explanation_df.head(5),
        }

if __name__ == "__main__":
    # Test block to verify explainer functionality on processed sample data
    print("🧪 Testing SHAP explanation module on a single record...")
    
    train_path = "data/processed_train.csv"
    if os.path.exists(train_path):
        df = pd.read_csv(train_path)
        # Isolate a single sample applicant row, dropping index tags
        sample_applicant = df.drop(columns=['SK_ID_CURR', 'TARGET']).iloc[[0]]
        
        explainer_instance = CreditRiskExplainer()
        result = explainer_instance.explain_instance(sample_applicant)
        
        print(f"\n✅ Individual Default Probability calculated: {result['default_probability']:.4f}")
        print("\n📋 Top 5 Risk Drivers for this Applicant:")
        print(result['top_drivers'])
    else:
        print("⚠️ Test skipped: 'data/processed_train.csv' not found to draw a test sample row.")