import numpy as np
from sklearn.metrics import roc_auc_score, precision_recall_curve, auc, f1_score, classification_report

def calculate_metrics(y_true, y_pred_proba):
    """
    Calculates advanced evaluation metrics and automatically finds the optimal 
    credit risk prediction threshold to counter extreme class imbalance.
    """
    roc_auc = roc_auc_score(y_true, y_pred_proba)
    
    precision, recall, thresholds = precision_recall_curve(y_true, y_pred_proba)
    pr_auc = auc(recall, precision)
    
    # Dynamically find the best threshold optimizing the F1-score
    # Avoid the last element because precision/recall boundary handles placeholder 1.0
    f1_scores = [2 * (p * r) / (p + r + 1e-10) for p, r in zip(precision[:-1], recall[:-1])]
    best_idx = np.argmax(f1_scores) if len(f1_scores) > 0 else 0
    optimal_threshold = thresholds[best_idx] if len(thresholds) > 0 else 0.5
    
    # Fallback to a practical floor if the math selects something too extreme
    if optimal_threshold < 0.05 or optimal_threshold > 0.5:
         optimal_threshold = 0.15
         
    # Classify based on our optimized credit risk threshold
    y_pred_class = (y_pred_proba >= optimal_threshold).astype(int)
    f1 = f1_score(y_true, y_pred_class)
    
    print("\n📊 --- MODEL EVALUATION METRICS ---")
    print(f"🔹 ROC-AUC Score       : {roc_auc:.4f}")
    print(f"🔹 PR-AUC Score        : {pr_auc:.4f}")
    print(f"🔹 Optimized Threshold  : {optimal_threshold:.4f}")
    print(f"🔹 F1-Score (Optimized): {f1:.4f}\n")
    print(f"📋 Detailed Classification Report (Threshold={optimal_threshold:.4f}):")
    print(classification_report(y_true, y_pred_class))
    
    return {"roc_auc": roc_auc, "pr_auc": pr_auc, "f1": f1, "optimal_threshold": optimal_threshold}