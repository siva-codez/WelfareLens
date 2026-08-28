from fastapi import APIRouter
from backend.app.schemas.welfare import PredictionRequest, PredictionResponse
from backend.app.explainability.shap_service import shap_service
import pandas as pd
import numpy as np

router = APIRouter(prefix="/api/predict", tags=["Prediction"])

@router.post("", response_model=PredictionResponse)
def predict_welfare_decision(req: PredictionRequest):
    data_dict = req.model_dump()
    
    if shap_service.is_ready():
        df_row = pd.DataFrame([data_dict])
        all_features = shap_service.feature_meta.get("all_features", list(data_dict.keys()))
        df_model_input = df_row[[c for c in all_features if c in df_row.columns]].copy()
        
        transformed = shap_service.preprocessor.transform(df_model_input)
        prob_reject = float(shap_service.model.predict_proba(transformed)[0, 1])
    else:
        # Fallback calculation
        doc_comp = float(data_dict.get("document_completeness", 0.7))
        prob_reject = float(np.clip(1.0 - (doc_comp * 0.8), 0.1, 0.9))

    prob_reject = round(prob_reject, 4)
    prob_approve = round(1.0 - prob_reject, 4)
    decision = "REJECTED" if prob_reject >= 0.50 else "APPROVED"

    # Uncertainty flag if within 45% - 55%
    is_uncertain = (0.45 <= prob_reject <= 0.55)
    
    if is_uncertain:
        confidence = "LOW_CONFIDENCE (UNCERTAIN)"
        summary = "The model is uncertain. The predicted score is borderline and should not be treated as conclusive evidence without secondary review."
    elif prob_reject >= 0.75 or prob_reject <= 0.25:
        confidence = "HIGH"
        summary = f"Model predicts {decision} with strong confidence ({prob_reject if decision == 'REJECTED' else prob_approve:.1%})."
    else:
        confidence = "MODERATE"
        summary = f"Model predicts {decision} with moderate confidence ({prob_reject if decision == 'REJECTED' else prob_approve:.1%})."

    return {
        "predicted_decision": decision,
        "rejection_probability": prob_reject,
        "approval_probability": prob_approve,
        "confidence_level": confidence,
        "uncertainty_flag": is_uncertain,
        "summary_message": summary
    }
