# Data directory (local only)

Large datasets and the SQLite database are **not** stored in Git.

## Setup

1. Place Home Credit CSV files in this folder (see Kaggle / project docs).
2. Build the database and processed files:

```bash
python -m src.data.loader
python -m src.data.preprocessor
```

This creates `credit_risk.db`, `processed_train.csv`, and `eda_cache.json` locally.
