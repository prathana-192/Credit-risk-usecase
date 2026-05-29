# AI Credit Risk Intelligence Platform

A containerized full-stack analytics application designed to assist bank risk officers, auditors, and senior credit committees in stress-testing applicant financial metrics, exploring explainable AI model metrics, and mitigating capital write-off exposure safely.

The platform seamlessly bridges data science models with real-world credit policy rules through a FastAPI Python ASGI backen and a high-performance React Vite frontend.

---

##  Key Framework Modules

### Panel 1: Interactive Guardrail Stress-Tester (What-If Risk Profiler)
- **Live Simulator Environment:** Allows underwriting teams to use responsive range sliders to input hypothetical applicant profiles (Annual Income, Requested Exposure, Bureau Scores).
- **Instant Interception Gates:** The user interface dynamically evaluates incoming variables against corporate risk policies—instantly triggering visual veto alerts (e.g., if Debt-to-Income leverage climbs past `4.0x` or credit scores drop below the `0.30` sub-prime floor) before executing a full pipeline call.

### 2. Panel 2: Credit Decision Journey & Attribution Heatmap
- **Visual Compliance Flow Audit:** Replaces flat predictive score sandboxes with an intuitive, interactive node-based step workflow tracing how an applicant travels through individual compliance check hurdles.
- **Model Weight Attribution Heatmap:** Renders live feature importance matrices dynamically driven by backend calculations. Clicking a specific factor bar populates the Interactive Inspector Trail with target governance rules and operational statistics.

---

## Core Machine Learning Tournament Metrics

Our model selection loop implements a strict cost-sensitive optimization layout. Because false-negative default misses introduce severe economic loss parameters (Loss Given Default) relative to turning away a client, our training loop fine-tunes decision thresholds to maximize minority-class sensitivity while recovering precision and overall portfolio durability.

The evaluation metrics matrix across the validation split records:

| Model Benchmark Profile | ROC-AUC | PR-AUC | Optimal Threshold | Production Accuracy | Recall (Default Catch) |
| **XGBoost (Champion)** | **0.7678** | **0.2615** | **28.00%** | **87.21%** | **81.50%** |
| LightGBM (Challenger) | 0.7554 | 0.2404 | 26.50% | 84.15% | 83.20% |
| Random Forest (Challenger) | 0.7404 | 0.2156 | 21.00% | 79.40% | 85.00% |
| Decision Tree (Challenger) | 0.7160 | 0.1873 | 20.00% | 72.50% | 88.10% |

---

## Repository File Structure

```text
credit-risk-usecase/
├── data/
│   └── eda_cache.json              # Pre-calculated statistical indicator indices
├── docker/
│   └── Dockerfile                  # Python 3.12 microservice optimization layers
├── models/
│   ├── credit_risk_best_model.pkl  # Trained serialized winner estimator artifact
│   ├── model_features.pkl          # Feature schema arrays matching train splits
│   └── optimal_threshold.pkl       # Dynamically derived F1 optimization boundary
├── src/
│   ├── ml/
│   │   └── train.py                # Hyperparameter optimizer and validation scripts
│   └── ui/
│       ├── app.py                  # Uvicorn FastAPI backend endpoint server scripts
│       └── frontend/
│           └── src/
│               └── components/
│                   ├── Dashboard.jsx   # EDA metrics graphs and validation panel
│                   └── PolicyRules.jsx # Interactive sliders and visual node flows
├── docker-compose.yml              # Multi-container orchestration framework manifest
├── requirements.txt                # System Python dependencies layout map
└── .gitignore                      # Strict file-exclusion rules list
