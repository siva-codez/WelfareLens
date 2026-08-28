from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from backend.app.database import get_db
from backend.app.models.welfare import Application, VillageStatistics, AuditLog
from backend.app.explainability.shap_service import shap_service

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    total_apps = db.query(Application).count()
    approved_count = db.query(Application).filter(Application.decision == "APPROVED").count()
    rejected_count = db.query(Application).filter(Application.decision == "REJECTED").count()
    rejection_rate = (rejected_count / total_apps) if total_apps > 0 else 0.0

    high_risk_villages_count = db.query(VillageStatistics).filter(VillageStatistics.risk_level == "HIGH CONCERN").count()
    stat_significant_disparities = db.query(VillageStatistics).filter(VillageStatistics.p_value < 0.05).count()

    # Alerts
    alerts = [
        {
            "id": 1,
            "type": "CRITICAL_DISPARITY",
            "title": "Severe Rejection Elevation in Kovilpatti North",
            "message": "Rejection rate at 71.2% (+36.4% above district baseline, p = 0.003). Documentation friction detected.",
            "village": "Kovilpatti North",
            "severity": "high"
        },
        {
            "id": 2,
            "type": "GEOGRAPHIC_FRICTION",
            "title": "Melur South Transit & Submission Delay",
            "message": "Applicants situated >30km from block office experiencing 68.4% rejection rate.",
            "village": "Melur South",
            "severity": "medium"
        },
        {
            "id": 3,
            "type": "MODEL_UNCERTAINTY",
            "title": "Low Model Confidence Cluster in Vadipatti",
            "message": "142 applications evaluated within borderline 48-52% confidence band.",
            "village": "Vadipatti East",
            "severity": "info"
        }
    ]

    return {
        "total_applications": total_apps,
        "approved": approved_count,
        "rejected": rejected_count,
        "overall_rejection_rate": round(rejection_rate, 4),
        "overall_approval_rate": round(1.0 - rejection_rate, 4),
        "high_risk_villages": high_risk_villages_count,
        "statistically_significant_disparities": stat_significant_disparities,
        "alerts": alerts
    }

@router.get("/trends")
def get_dashboard_trends(db: Session = Depends(get_db)):
    results = db.query(
        Application.application_month,
        Application.decision,
        func.count(Application.id)
    ).group_by(Application.application_month, Application.decision).all()

    month_data = {}
    for month, decision, count in results:
        if month not in month_data:
            month_data[month] = {"approved": 0, "rejected": 0}
        if decision == "APPROVED":
            month_data[month]["approved"] += count
        elif decision == "REJECTED":
            month_data[month]["rejected"] += count

    trends = []
    for month in sorted(month_data.keys()):
        appr = month_data[month]["approved"]
        rej = month_data[month]["rejected"]
        tot = appr + rej
        rate = (rej / tot) if tot > 0 else 0.0
        trends.append({
            "month": month,
            "total": tot,
            "approved": appr,
            "rejected": rej,
            "rejection_rate": round(rate, 4)
        })

    return trends


@router.get("/villages")
def get_dashboard_villages(limit: int = 10, db: Session = Depends(get_db)):
    villages = db.query(VillageStatistics).order_by(VillageStatistics.rejection_rate.desc()).limit(limit).all()
    return villages

@router.get("/rejection-factors")
def get_top_rejection_factors():
    # Global SHAP factor influences
    return shap_service.get_global_explanations()
