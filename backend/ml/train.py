import os
import json
import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, roc_curve

import sys
base_dir_ml = os.path.dirname(os.path.abspath(__file__))
backend_root = os.path.dirname(base_dir_ml)
ws_root = os.path.dirname(backend_root)
for p in [ws_root, backend_root, base_dir_ml]:
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.data.generate_dataset import generate_welfare_dataset
except ImportError:
    from data.generate_dataset import generate_welfare_dataset


NUMERICAL_FEATURES = [
    "applicant_age",
    "income",
    "family_size",
    "land_ownership",
    "document_completeness",
    "application_delay_days",
    "distance_to_office"
]

CATEGORICAL_FEATURES = [
    "gender",
    "employment_status",
    "education_level",
    "disability_status",
    "housing_type",
    "bank_account",
    "aadhaar_verified",
    "previous_benefit",
    "scheme_type",
    "digital_literacy",
    "previous_rejection",
    "village",
    "district",
    "block"
]

ALL_MODEL_FEATURES = NUMERICAL_FEATURES + CATEGORICAL_FEATURES

def train_and_evaluate_models():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    artifacts_dir = os.path.join(base_dir, "artifacts")
    os.makedirs(artifacts_dir, exist_ok=True)

    csv_path = os.path.join(os.path.dirname(base_dir), "data", "synthetic_welfare_dataset.csv")
    if os.path.exists(csv_path):
        print(f"Loading existing dataset from {csv_path}...")
        df = pd.read_csv(csv_path)
    else:
        print("Generating new dataset...")
        df = generate_welfare_dataset(num_records=25000, seed=42)
        df.to_csv(csv_path, index=False)

    print(f"Dataset shape: {df.shape}")

    # Prepare features and target
    # Target: 1 for REJECTED, 0 for APPROVED
    X = df[ALL_MODEL_FEATURES].copy()
    y = (df["decision"] == "REJECTED").astype(int)

    # Train / Test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"Training set: {X_train.shape[0]} samples, Test set: {X_test.shape[0]} samples")

    # Preprocessor
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERICAL_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL_FEATURES)
        ]
    )

    X_train_transformed = preprocessor.fit_transform(X_train)
    X_test_transformed = preprocessor.transform(X_test)

    # Get feature names after one-hot encoding
    cat_encoder = preprocessor.named_transformers_["cat"]
    cat_feature_names = list(cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES))
    all_feature_names = NUMERICAL_FEATURES + cat_feature_names

    models = {
        "Random Forest (Auditing Core)": RandomForestClassifier(n_estimators=100, max_depth=12, min_samples_split=8, random_state=42, n_jobs=-1),
        "Gradient Boosting Classifier": GradientBoostingClassifier(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42),
        "Decision Tree Classifier": DecisionTreeClassifier(max_depth=8, min_samples_split=10, random_state=42),
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42)
    }

    metrics_list = []
    trained_models = {}
    primary_model_name = "Random Forest (Auditing Core)"

    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train_transformed, y_train)
        y_pred = model.predict(X_test_transformed)
        y_prob = model.predict_proba(X_test_transformed)[:, 1]

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred))
        rec = float(recall_score(y_test, y_pred))
        f1 = float(f1_score(y_test, y_pred))
        roc_auc = float(roc_auc_score(y_test, y_prob))

        metrics_list.append({
            "model_name": name,
            "model_type": name.split(" ")[0],
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4),
            "is_primary": (name == primary_model_name)
        })
        trained_models[name] = model

    # Primary Model Diagnostics
    primary_model = trained_models[primary_model_name]
    y_pred_primary = primary_model.predict(X_test_transformed)
    y_prob_primary = primary_model.predict_proba(X_test_transformed)[:, 1]

    cm = confusion_matrix(y_test, y_pred_primary)
    cm_dict = {
        "true_negative": int(cm[0, 0]),
        "false_positive": int(cm[0, 1]),
        "false_negative": int(cm[1, 0]),
        "true_positive": int(cm[1, 1])
    }

    fpr, tpr, thresholds = roc_curve(y_test, y_prob_primary)
    # Downsample ROC points for sleek frontend rendering
    step = max(1, len(fpr) // 40)
    roc_points = [
        {"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4), "threshold": round(float(thresholds[i]), 4)}
        for i in range(0, len(fpr), step)
    ]
    if roc_points[-1]["fpr"] != 1.0:
        roc_points.append({"fpr": 1.0, "tpr": 1.0, "threshold": 0.0})

    # Feature Importance (Mapped back to original domain categories)
    importances = primary_model.feature_importances_
    
    # Aggregate one-hot feature importances back to original features for clarity
    feature_group_importance = {}
    for orig_f in NUMERICAL_FEATURES:
        idx = all_feature_names.index(orig_f)
        feature_group_importance[orig_f] = float(importances[idx])

    for orig_f in CATEGORICAL_FEATURES:
        matching_indices = [i for i, name in enumerate(all_feature_names) if name.startswith(f"{orig_f}_")]
        if matching_indices:
            feature_group_importance[orig_f] = float(sum(importances[i] for i in matching_indices))
        else:
            feature_group_importance[orig_f] = 0.0

    sorted_feat_imp = sorted(
        [{"feature": k, "importance": round(v, 4)} for k, v in feature_group_importance.items()],
        key=lambda x: x["importance"],
        reverse=True
    )

    # Initialize SHAP TreeExplainer
    print("Computing SHAP TreeExplainer and Background Reference...")
    # Use TreeExplainer for Random Forest
    explainer = shap.TreeExplainer(primary_model)

    # Compute Global SHAP on a representative sample of 300 test records
    sample_indices = np.random.choice(len(X_test), size=min(300, len(X_test)), replace=False)
    X_sample_transformed = X_test_transformed[sample_indices]
    shap_values_sample = explainer.shap_values(X_sample_transformed)

    # In binary classification, shap_values is a list [class_0, class_1] or array (N, M, 2)
    if isinstance(shap_values_sample, list):
        shap_values_rej = shap_values_sample[1]
    elif len(shap_values_sample.shape) == 3:
        shap_values_rej = shap_values_sample[:, :, 1]
    else:
        shap_values_rej = shap_values_sample

    mean_abs_shap = np.mean(np.abs(shap_values_rej), axis=0)

    # Map back to high-level features
    global_shap_by_feature = {}
    for orig_f in NUMERICAL_FEATURES:
        idx = all_feature_names.index(orig_f)
        global_shap_by_feature[orig_f] = float(mean_abs_shap[idx])

    for orig_f in CATEGORICAL_FEATURES:
        matching_indices = [i for i, name in enumerate(all_feature_names) if name.startswith(f"{orig_f}_")]
        if matching_indices:
            global_shap_by_feature[orig_f] = float(sum(mean_abs_shap[i] for i in matching_indices))

    category_mapping = {
        "document_completeness": "DOCUMENTATION",
        "income": "ECONOMIC",
        "aadhaar_verified": "DOCUMENTATION",
        "bank_account": "DOCUMENTATION",
        "distance_to_office": "GEOGRAPHIC",
        "previous_rejection": "PROCESS",
        "application_delay_days": "PROCESS",
        "housing_type": "ECONOMIC",
        "land_ownership": "ECONOMIC",
        "village": "GEOGRAPHIC",
        "district": "GEOGRAPHIC",
        "block": "GEOGRAPHIC",
        "employment_status": "ECONOMIC",
        "scheme_type": "PROCESS",
        "family_size": "DEMOGRAPHIC",
        "applicant_age": "DEMOGRAPHIC",
        "education_level": "DEMOGRAPHIC",
        "digital_literacy": "DEMOGRAPHIC",
        "disability_status": "DEMOGRAPHIC",
        "previous_benefit": "PROCESS",
        "gender": "DEMOGRAPHIC"
    }

    friendly_labels = {
        "document_completeness": "Document Completeness Rate",
        "income": "Annual Household Income",
        "aadhaar_verified": "Aadhaar Identity Verification",
        "bank_account": "Active Bank Account Linked",
        "distance_to_office": "Distance to Processing Block Office",
        "previous_rejection": "Prior Application History",
        "application_delay_days": "Administrative Processing Delay",
        "housing_type": "Housing Category (Kutcha/Pucca)",
        "land_ownership": "Agricultural Landholding (Acres)",
        "village": "Village Infrastructure & Location",
        "district": "District Administration",
        "block": "Block Jurisdiction",
        "employment_status": "Employment Classification",
        "scheme_type": "Welfare Scheme Type",
        "family_size": "Family Household Size",
        "applicant_age": "Applicant Age",
        "education_level": "Education Qualification",
        "digital_literacy": "Digital Literacy Level",
        "disability_status": "Disability Welfare Status",
        "previous_benefit": "Prior Scheme Beneficiary",
        "gender": "Applicant Gender"
    }

    global_shap_list = []
    for k, v in sorted(global_shap_by_feature.items(), key=lambda x: x[1], reverse=True):
        global_shap_list.append({
            "feature": k,
            "feature_name": friendly_labels.get(k, k.replace("_", " ").title()),
            "mean_abs_shap": round(float(v), 4),
            "category": category_mapping.get(k, "OTHER")
        })

    # Save artifacts
    print("Saving serialized model artifacts...")
    joblib.dump(primary_model, os.path.join(artifacts_dir, "model.pkl"))
    joblib.dump(preprocessor, os.path.join(artifacts_dir, "preprocessor.pkl"))
    joblib.dump(trained_models, os.path.join(artifacts_dir, "all_models.pkl"))
    joblib.dump(explainer, os.path.join(artifacts_dir, "shap_explainer.pkl"))

    # Save background reference sample for counterfactuals / reference
    joblib.dump(X_train.sample(min(500, len(X_train)), random_state=42), os.path.join(artifacts_dir, "background_df.pkl"))

    with open(os.path.join(artifacts_dir, "feature_names.json"), "w") as f:
        json.dump({
            "numerical": NUMERICAL_FEATURES,
            "categorical": CATEGORICAL_FEATURES,
            "all_features": ALL_MODEL_FEATURES,
            "encoded_feature_names": all_feature_names,
            "friendly_labels": friendly_labels,
            "category_mapping": category_mapping
        }, f, indent=2)

    metrics_payload = {
        "models": metrics_list,
        "primary_model_name": primary_model_name,
        "confusion_matrix": cm_dict,
        "roc_curve": roc_points,
        "feature_importances": sorted_feat_imp,
        "global_shap_importances": global_shap_list,
        "dataset_summary": {
            "total_records": len(df),
            "train_records": len(X_train),
            "test_records": len(X_test),
            "rejection_rate": round(float((df["decision"] == "REJECTED").mean()), 4),
            "approval_rate": round(float((df["decision"] == "APPROVED").mean()), 4)
        },
        "responsible_ai_note": "Model performance alone does not prove that a decision system is fair. High predictive accuracy can co-occur with disparate regional documentation barriers. Statistical and fairness audits must accompany model evaluation."
    }

    with open(os.path.join(artifacts_dir, "metrics.json"), "w") as f:
        json.dump(metrics_payload, f, indent=2)

    print("Model training & artifact generation completed successfully!")
    return metrics_payload

if __name__ == "__main__":
    train_and_evaluate_models()
