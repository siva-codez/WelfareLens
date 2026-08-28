from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.models.welfare import Application, AuditLog
from backend.app.schemas.welfare import CounterfactualRequest, CounterfactualResponse
from backend.app.services.counterfactual_engine import counterfactual_engine

router = APIRouter(prefix="/api/counterfactual", tags=["Why Simulator & Counterfactuals"])

@router.post("", response_model=CounterfactualResponse)
def simulate_counterfactual(req: CounterfactualRequest, db: Session = Depends(get_db)):
    base_dict = req.features.model_dump()
    app_id = req.application_id

    # If application_id was provided, ensure we pull baseline from DB
    if app_id:
        app = db.query(Application).filter(Application.application_id == app_id).first()
        if app:
            base_dict = {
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

    result = counterfactual_engine.simulate(base_dict, req.modified_features)

    # Log audit
    try:
        audit = AuditLog(
            user_email="citizen@welfarelens.demo",
            action="Ran Counterfactual Simulation",
            target_id=app_id or "CUSTOM_SIMULATION",
            details=f"Simulated {len(req.modified_features)} feature modifications in Why Simulator"
        )
        db.add(audit)
        db.commit()
    except Exception:
        pass

    return result
