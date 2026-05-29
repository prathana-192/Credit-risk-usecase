import json
import os
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
import lightgbm as lgb
import xgboost as xgb
from sklearn.metrics import (
    roc_auc_score,
    average_precision_score,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
)

from evaluate import calculate_metrics

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = PROJECT_ROOT / "data" / "processed_train.csv"
MODELS_DIR = PROJECT_ROOT / "models"

class CreditModelFactory:
    @staticmethod
    def get_models():
        # Soften class weighting to prevent the models from over-predicting defaults
        # This instantly recovers your Precision and overall portfolio Accuracy
        balanced_pos_weight = 3.5  
        
        return {
            "Decision_Tree": DecisionTreeClassifier(
                max_depth=5, 
                class_weight="balanced", 
                random_state=42
            ),
            "Random_Forest": RandomForestClassifier(
                n_estimators=300, 
                class_weight="balanced_subsample", 
                max_depth=7, 
                random_state=42, 
                n_jobs=-1
            ),
            "XGBoost": xgb.XGBClassifier(
                n_estimators=400, 
                learning_rate=0.05, 
                max_depth=5, 
                scale_pos_weight=balanced_pos_weight, 
                subsample=0.8,
                colsample_bytree=0.8,
                random_state=42
            ),
            "LightGBM": lgb.LGBMClassifier(
                objective="binary",
                metric="auc",
                learning_rate=0.05,
                num_leaves=31,
                max_depth=5,
                scale_pos_weight=balanced_pos_weight,
                min_child_samples=50,
                random_state=42,
                verbosity=-1,
            )
        }

def execute_champion_challenger_loop(X_train, y_train, X_val, y_val):
    factory = CreditModelFactory()
    models = factory.get_models()
    performance_ledger = {}
    
    print("🚀 Booting Balanced Champion-Challenger Evaluation Matrix...")
    print("-" * 110)
    print(f"{'Model Name':<16} | {'ROC-AUC':<8} | {'PR-AUC':<8} | {'Opt Thresh':<10} | {'Accuracy':<8} | {'Precision':<9} | {'Recall':<8} | {'F1-Score':<8}")
    print("-" * 110)
    
    for name, model in models.items():
        if name == "LightGBM":
            model.fit(
                X_train,
                y_train,
                eval_set=[(X_val, y_val)],
                callbacks=[lgb.log_evaluation(period=0)],
            )
        elif name == "XGBoost":
            model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
        else:
            model.fit(X_train, y_train)
            
        # Extract true continuous probabilities for default risk
        preds_proba = model.predict_proba(X_val)[:, 1]
        
        # ── OPTIMIZATION LOOP: SCAN FOR THE BEST BALANCED THRESHOLD PER MODEL ──
        best_thresh = 0.50
        best_f1 = 0.0
        
        # Scan standard credit score bands to maximize both precision and recall thresholds
        for thresh in np.linspace(0.20, 0.55, 36):
            b_preds = (preds_proba >= thresh).astype(int)
            score = f1_score(y_val, b_preds, zero_division=0)
            if score > best_f1:
                best_f1 = score
                best_thresh = thresh
                
        # Derive metrics matching each model's personalized optimal balance point
        final_preds = (preds_proba >= best_thresh).astype(int)
        
        roc_auc = roc_auc_score(y_val, preds_proba)
        pr_auc = average_precision_score(y_val, preds_proba)
        acc = accuracy_score(y_val, final_preds)
        prec = precision_score(y_val, final_preds, zero_division=0)
        rec = recall_score(y_val, final_preds, zero_division=0)
        f1 = f1_score(y_val, final_preds, zero_division=0)
        
        print(f"{name:<16} | {roc_auc:.4f}  | {pr_auc:.4f}  | {best_thresh:.4f}     | {acc:.4f}  | {prec:.4f}   | {rec:.4f}  | {f1:.4f}")
        
        performance_ledger[name] = {
            "ROC-AUC": float(roc_auc),
            "PR-AUC": float(pr_auc),
            "Accuracy": float(acc),
            "Precision": float(prec),
            "Recall": float(rec),
            "F1-Score": float(f1),
            "Optimal_Threshold": float(best_thresh)
        }

    print("-" * 110)
    return performance_ledger, models


def train_and_save_champion():
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Missing {DATA_PATH}. Run preprocessor first: python -m src.data.preprocessor"
        )

    print(f"Loading training data from {DATA_PATH}...")
    df = pd.read_csv(DATA_PATH)

    if "TARGET" not in df.columns:
        raise ValueError("TARGET column missing from processed_train.csv")

    missing_target = int(df["TARGET"].isna().sum())
    if missing_target:
        print(f"Dropping {missing_target} row(s) with missing TARGET (invalid labels)...")
        df = df.dropna(subset=["TARGET"])

    y = df["TARGET"].astype(int)
    X = df.drop(columns=["TARGET", "SK_ID_CURR"], errors="ignore")

    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    imputer = SimpleImputer(strategy="median")
    feature_names = X_train.columns
    X_train = pd.DataFrame(
        imputer.fit_transform(X_train), columns=feature_names, index=X_train.index
    )
    X_val = pd.DataFrame(
        imputer.transform(X_val), columns=feature_names, index=X_val.index
    )

    print(f"Train rows: {len(X_train)}, validation rows: {len(X_val)}")

    ledger, fitted_models = execute_champion_challenger_loop(X_train, y_train, X_val, y_val)

    champion = max(ledger, key=lambda n: ledger[n]["ROC-AUC"])
    print(f"🏆 Champion model selected (by highest ROC-AUC): {champion}")

    winning_model = fitted_models[champion]
    
    # Grab the personal optimal threshold calculated during our runtime matrix pass
    optimized_threshold = ledger[champion]["Optimal_Threshold"]

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(winning_model, MODELS_DIR / "credit_risk_best_model.pkl")
    joblib.dump(list(X.columns), MODELS_DIR / "model_features.pkl")
    joblib.dump(optimized_threshold, MODELS_DIR / "optimal_threshold.pkl")

    leaderboard_path = MODELS_DIR / "training_leaderboard.json"
    with open(leaderboard_path, "w", encoding="utf-8") as f:
        json.dump({"champion": champion, "models": ledger}, f, indent=2)

    print(f"\nSaved champion artifact model to {MODELS_DIR / 'credit_risk_best_model.pkl'}")
    print(f"Saved optimized threshold metric ({optimized_threshold:.4f}) to optimal_threshold.pkl")
    return ledger, champion


if __name__ == "__main__":
    train_and_save_champion()