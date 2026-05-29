import os
from pathlib import Path
import pandas as pd
from sqlalchemy import create_engine
from dotenv import load_dotenv

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(_PROJECT_ROOT / ".env")

# Get the database URL from the environment, fallback to a local path if not found
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///data/credit_risk.db")

def get_db_engine():
    """Creates and returns a SQLAlchemy database engine."""
    # Ensure the directory for the database exists
    db_path = DATABASE_URL.replace("sqlite:///", "")
    db_dir = os.path.dirname(db_path)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir)
        
    return create_engine(DATABASE_URL)

def load_csv_to_sql(file_name, table_name, engine, chunksize=50000, valid_ids=None, id_col=None):
    """
    Reads a CSV file in chunks and writes it to an SQL table.
    If valid_ids is provided, it filters rows to keep only related historical data.
    """
    csv_path = os.path.join("data", file_name)
    
    if not os.path.exists(csv_path):
        print(f"⚠️ Warning: File {csv_path} not found. Skipping table '{table_name}'.")
        return

    print(f"📦 Processing '{file_name}' into SQL table '{table_name}'...")
    
    # Initialize/overwrite the table on the first chunk, then append
    if_exists_behavior = 'replace'
    
    for chunk in pd.read_csv(csv_path, chunksize=chunksize):
        # Filter rows if downsampling based on main application IDs
        if valid_ids is not None and id_col in chunk.columns:
            chunk = chunk[chunk[id_col].isin(valid_ids)]
            if chunk.empty:
                continue
                
        chunk.to_sql(table_name, engine, if_exists=if_exists_behavior, index=False)
        if_exists_behavior = 'append'
        
    print(f"✅ Successfully populated table '{table_name}'.")

def build_database(sample_size=None):
    """
    Main pipeline function to read all CSVs and build the relational SQLite database.
    Set sample_size=None to load the entire dataset.
    """
    engine = get_db_engine()
    
    # 1. Load the main training application table first
    app_train_path = os.path.join("data", "application_train.csv")
    if not os.path.exists(app_train_path):
        print("❌ Critical Error: 'application_train.csv' missing from data/ folder.")
        return
        
    print(f"⚙️ Initializing database build...")
    
    if sample_size:
        print(f"🔬 Downsampling mode active: Extracting top {sample_size} records.")
        df_app = pd.read_csv(app_train_path, nrows=sample_size)
        df_app.to_sql("application_train", engine, if_exists='replace', index=False)
        # Extract the valid client IDs to maintain referential integrity across other tables
        valid_curr_ids = set(df_app['SK_ID_CURR'].unique())
        print(f"✅ Successfully populated table 'application_train' (Sampled).")
    else:
        print("🚀 Full ingestion mode active (This may take a few minutes)...")
        load_csv_to_sql("application_train.csv", "application_train", engine)
        df_app = pd.read_csv(app_train_path, usecols=['SK_ID_CURR'])
        valid_curr_ids = set(df_app['SK_ID_CURR'].unique())

    # 2. Load the main test application table
    load_csv_to_sql("application_test.csv", "application_test", engine, valid_ids=None)

    # 3. Load historical data tables connected via SK_ID_CURR
    curr_id_tables = {
        "bureau.csv": "bureau",
        "previous_application.csv": "previous_application",
        "POS_CASH_balance.csv": "pos_cash_balance",
        "installments_payments.csv": "installments_payments",
        "credit_card_balance.csv": "credit_card_balance"
    }
    
    for file, table in curr_id_tables.items():
        load_csv_to_sql(file, table, engine, valid_ids=valid_curr_ids, id_col='SK_ID_CURR')

    # 4. Load bureau_balance which links via SK_ID_BUREAU
    # To filter this correctly during sampling, we look up valid bureau IDs from the bureau table
    if sample_size and os.path.exists(os.path.join("data", "bureau.csv")):
        try:
            df_bureau = pd.read_sql("SELECT SK_ID_BUREAU FROM bureau", engine)
            valid_bureau_ids = set(df_bureau['SK_ID_BUREAU'].unique())
            load_csv_to_sql("bureau_balance.csv", "bureau_balance", engine, valid_ids=valid_bureau_ids, id_col='SK_ID_BUREAU')
        except Exception as e:
            print(f"⚠️ Could not filter bureau_balance: {e}")
            load_csv_to_sql("bureau_balance.csv", "bureau_balance", engine)
    else:
        load_csv_to_sql("bureau_balance.csv", "bureau_balance", engine)

    print("\n🎉 Database construction complete! Local database is ready for querying.")

if __name__ == "__main__":
    # For testing and initializing locally, run with a clean 10,000 row sample
    build_database(sample_size=None)