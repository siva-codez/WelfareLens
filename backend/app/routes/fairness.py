from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.welfare import FairnessDashboardResponse
from backend.app.fairness.fairness_engine import fairness_engine
from backend.app.models.welfare import AuditLog

router = APIRouter(prefix="/api/fairness", tags=["Fairness & Equity Audit"])

@router.get("", response_model=FairnessDashboardResponse)
def get_fairness_dashboard(db: Session = Depends(get_db)):
    result = fairness_engine.compute_fairness_dashboard(db)

    # Log audit
    try:
        audit = AuditLog(
            user_email="auditor@welfarelens.demo",
            action="Ran Fairness Audit",
            target_id="GLOBAL_COHORTS",
            details="Audited Disparate Impact and Demographic Parity metrics across all cohorts"
        )
        db.add(audit)
        db.commit()
    except Exception:
        pass

    return result
