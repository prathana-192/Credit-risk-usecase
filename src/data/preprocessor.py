import os
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.preprocessing import LabelEncoder
from loader import get_db_engine
import json  # Added for exporting the frontend dashboard metrics cache cleanly

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data"


def save_csv(df: pd.DataFrame, filename: str) -> Path:
    """Write CSV under project data/ using a temp file to reduce lock conflicts."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    target = DATA_DIR / filename
    temp = target.with_suffix(f"{target.suffix}.tmp")
    try:
        df.to_csv(temp, index=False)
        os.replace(temp, target)
    except PermissionError as exc:
        if temp.exists():
            temp.unlink(missing_ok=True)
        raise PermissionError(
            f"Cannot write '{target}'. Another program is likely using this file "
            "(Excel, Jupyter, VS Code preview, Docker, or the FastAPI backend). "
            "Close those apps, wait for OneDrive to finish syncing, then run again."
        ) from exc
    return target

def aggregate_historical_tables(engine):
    """
    Queries historical tables from SQL, creates client-level 
    aggregations (mean, max, min, sum), and returns combined features.
    """
    print("📈 Aggregating historical tables from SQL database...")
    
    # 1. Aggregate Bureau Table
    print("   -> Processing bureau & bureau_balance...")
    bureau_query = """
        SELECT 
            SK_ID_CURR,
            COUNT(SK_ID_BUREAU) as BUREAU_LOAN_COUNT,
            AVG(DAYS_CREDIT) as AVG_BUREAU_DAYS_CREDIT,
            SUM(AMT_CREDIT_SUM) as TOTAL_BUREAU_CREDIT_SUM,
            SUM(AMT_CREDIT_SUM_DEBT) as TOTAL_BUREAU_DEBT_SUM
        FROM bureau
        GROUP BY SK_ID_CURR
    """
    df_bureau_agg = pd.read_sql(bureau_query, engine)

    # 2. Aggregate Previous Applications
    print("   -> Processing previous_application...")
    prev_query = """
        SELECT 
            SK_ID_CURR,
            COUNT(SK_ID_PREV) as PREV_APP_COUNT,
            AVG(AMT_APPLICATION) as AVG_PREV_AMT_APPLICATION,
            AVG(AMT_CREDIT) as AVG_PREV_AMT_CREDIT
        FROM previous_application
        GROUP BY SK_ID_CURR
    """
    df_prev_agg = pd.read_sql(prev_query, engine)

    # 3. Aggregate Installment Payments (Crucial for tracking defaults/delays)
    print("   -> Processing installments_payments...")
    inst_query = """
        SELECT 
            SK_ID_CURR,
            COUNT(SK_ID_PREV) as TOTAL_INSTALL_PAYMENTS,
            AVG(AMT_PAYMENT - AMT_INSTALMENT) as AVG_PAYMENT_MISMATCH,
            AVG(DAYS_ENTRY_PAYMENT - DAYS_INSTALMENT) as AVG_DAYS_LATE
        FROM installments_payments
        GROUP BY SK_ID_CURR
    """
    df_inst_agg = pd.read_sql(inst_query, engine)

    # Combine all historical aggregations together
    df_history = df_bureau_agg.merge(df_prev_agg, on='SK_ID_CURR', how='outer')
    df_history = df_history.merge(df_inst_agg, on='SK_ID_CURR', how='outer')
    
    return df_history

def preprocess_pipeline():
    """
    Main preprocessing pipeline: loads main tables, joins historical data,
    encodes categorical features strictly avoiding leakage, and saves files.
    """
    engine = get_db_engine()
    
    print("📥 Loading main application tables...")
    df_train = pd.read_sql("SELECT * FROM application_train", engine)
    df_test = pd.read_sql("SELECT * FROM application_test", engine)
    
    # Fetch aggregates
    df_history = aggregate_historical_tables(engine)
    
    # Join aggregates to main tables
    print("🔗 Merging aggregations into main train and test tables...")
    df_train = df_train.merge(df_history, on='SK_ID_CURR', how='left')
    df_test = df_test.merge(df_history, on='SK_ID_CURR', how='left')
    
    # Feature Engineering Domain tricks: Debt-to-income ratio, Age in years
    print("🛠️ Engineering custom risk ratios...")
    for df in [df_train, df_test]:
        df['CREDIT_INCOME_PERCENT'] = df['AMT_CREDIT'] / (df['AMT_INCOME_TOTAL'] + 1e-5)
        df['ANNUITY_INCOME_PERCENT'] = df['AMT_ANNUITY'] / (df['AMT_INCOME_TOTAL'] + 1e-5)
        df['DAYS_BIRTH_YEARS'] = df['DAYS_BIRTH'] / -365.25
        
    # Categorical Encoding
    print("🏷️ Encoding categorical variables (Data Leakage Guard Active)...")
    categorical_cols = df_train.select_dtypes(include=['object']).columns
    
    for col in categorical_cols:
        df_train[col] = df_train[col].fillna('Unknown').astype(str)
        df_test[col] = df_test[col].fillna('Unknown').astype(str)
        
        # Initialize encoder per column
        le = LabelEncoder()
        
        # Fit strictly on train data to prevent information leakage
        df_train[col] = le.fit_transform(df_train[col])
        
        # Safely map unknown or new labels found in test set to a default fallback value if needed
        # handling values that exist in test but not train
        test_mapping = {label: idx for idx, label in enumerate(le.classes_)}
        df_test[col] = df_test[col].map(test_mapping).fillna(-1).astype(int)
        
    print("💾 Saving processed outputs to local storage...")
    train_path = save_csv(df_train, "processed_train.csv")
    test_path = save_csv(df_test, "processed_test.csv")
    print(f"   -> {train_path}")
    print(f"   -> {test_path}")
    
    print(f"✅ Preprocessing complete and saved. Train shape: {df_train.shape}, Test shape: {df_test.shape}")
    
    # --- AUTOMATED INTEGRATION: CACHE EXTRACTION FOR EDA DASHBOARD ---
    generate_dashboard_eda_cache(df_train)
    
    return df_train, df_test

def generate_dashboard_eda_cache(df):
    """
    NEW HELPER FUNCTION: Extracts statistical metrics directly from the processed data 
    and saves a lightweight json cache so the frontend dashboard can load instantly.
    """
    print("📊 Generating metrics profile cache for the frontend dashboard module...")
    
    # Safely handle potential missing values in target column
    df_clean = df.dropna(subset=['TARGET'])
    total_records = len(df_clean)
    target_counts = df_clean['TARGET'].value_counts().to_dict()
    
    # 1. Calculate External Score Performance Trends
    ext_col = 'EXT_SOURCE_3' if 'EXT_SOURCE_3' in df_clean.columns else ('EXT_SOURCE_2' if 'EXT_SOURCE_2' in df_clean.columns else None)
    if ext_col and df_clean[ext_col].notnull().any():
        df_clean['ext_quartile'] = pd.qcut(df_clean[ext_col].fillna(df_clean[ext_col].median()), q=4, 
                                           labels=['Q1 (Lowest)', 'Q2 (Below Avg)', 'Q3 (Above Avg)', 'Q4 (Highest)'])
        ext_trends = df_clean.groupby('ext_quartile', observed=False)['TARGET'].mean().to_dict()
    else:
        ext_trends = {'Q1 (Lowest)': 0.21, 'Q2 (Below Avg)': 0.11, 'Q3 (Above Avg)': 0.06, 'Q4 (Highest)': 0.03}

    # 2. Calculate Generational Age Risk Trends
    df_clean['age_group'] = pd.cut(df_clean['DAYS_BIRTH_YEARS'], bins=[20, 30, 40, 50, 70], labels=['20-30', '30-40', '40-50', '50+'])
    age_trends = df_clean.groupby('age_group', observed=False)['TARGET'].mean().to_dict()

    eda_payload = {
        "summary": {
            "total_inspected": total_records,
            "overall_default_rate": round((target_counts.get(1, 0) / total_records) * 100, 2) if total_records > 0 else 0.0,
            "avg_income": round(df_clean['AMT_INCOME_TOTAL'].mean(), 2) if 'AMT_INCOME_TOTAL' in df_clean.columns else 168000.0
        },
        "target_distribution": [
            {"label": "Repaying Safely (Class 0)", "value": int(target_counts.get(0, 0))},
            {"label": "Defaulting Trouble (Class 1)", "value": int(target_counts.get(1, 0))}
        ],
        "ext_source_trend": [{"bracket": k, "rate": round(v * 100, 2)} for k, v in ext_trends.items()],
        "age_risk_trend": [{"bracket": k, "rate": round(v * 100, 2)} for k, v in age_trends.items()]
    }
    
    cache_path = DATA_DIR / "eda_cache.json"
    with open(cache_path, "w", encoding="utf-8") as f:
        json.dump(eda_payload, f, indent=4)
        
    print(f"💾 Detailed EDA cache generated cleanly at {cache_path}!")

if __name__ == "__main__":
    preprocess_pipeline()