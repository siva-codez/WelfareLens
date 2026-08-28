from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.models.welfare import Application, AuditLog
from backend.app.schemas.welfare import IndividualExplanationResponse, GlobalExplanationResponse
from backend.app.explainability.shap_service import shap_service

router = APIRouter(prefix="/api/explain", tags=["Explainability (SHAP)"])

@router.get("/global", response_model=GlobalExplanationResponse)
def get_global_explanations():
    return shap_service.get_global_explanations()

@router.get("/{application_id}", response_model=IndividualExplanationResponse)
def explain_application_by_id(application_id: str, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.application_id == application_id).first()
    if not app:
        if application_id.isdigit():
            app = db.query(Application).filter(Application.id == int(application_id)).first()
        if not app:
            raise HTTPException(status_code=404, detail=f"Application {application_id} not found")

    app_dict = {
        "application_id": app.application_id,
        "applicant_age": app.applicant_age,
        "gender": app.gender,
        "income": app.income,
        "family_size": app.family_size,
        "employment_status": app.employment_status,
        "education_level": app.education_level,
        "disability_status": app.disability_status,
        "land_ownership": app.land_ownership,
        "housing_type": app.housing_type,
        "bank_account": app.bank_account,
        "aadhaar_verified": app.aadhaar_verified,
        "document_completeness": app.document_completeness,
        "previous_benefit": app.previous_benefit,
        "scheme_type": app.scheme_type,
        "application_delay_days": app.application_delay_days,
        "village": app.village,
        "district": app.district,
        "block": app.block,
        "distance_to_office": app.distance_to_office,
        "digital_literacy": app.digital_literacy,
        "previous_rejection": app.previous_rejection,
        "decision": app.decision,
        "decision_score": app.decision_score
    }

    explanation = shap_service.explain_application(app_dict)

    # Log audit action
    try:
        audit = AuditLog(
            user_email="auditor@welfarelens.demo",
            action="Ran SHAP Explanation",
            target_id=app.application_id,
            details=f"Generated SHAP waterfall explanation for application {app.application_id}"
        )
        db.add(audit)
        db.commit()
    except Exception:
        pass

    return explanation
