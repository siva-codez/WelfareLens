from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, Dict, Any, List
from backend.app.database import get_db
from backend.app.models.welfare import Application, VillageStatistics, AuditLog
from backend.app.schemas.welfare import (
    VillageStatisticsOut, VillageDetailResponse, TwoProportionZTestResult, ChiSquareTestResult
)
from backend.app.statistics.stats_engine import stats_engine

router = APIRouter(prefix="/api/statistics", tags=["Statistical Audit"])

@router.get("/villages", response_model=List[VillageStatisticsOut])
def get_all_village_statistics(
    district: Optional[str] = None,
    risk_level: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(VillageStatistics)
    if district:
        query = query.filter(VillageStatistics.district == district)
    if risk_level:
        query = query.filter(VillageStatistics.risk_level == risk_level)

    return query.order_by(VillageStatistics.rejection_rate.desc()).all()

@router.get("/village/{village_name}", response_model=VillageDetailResponse)
def get_village_statistical_detail(village_name: str, db: Session = Depends(get_db)):
    v_stat = db.query(VillageStatistics).filter(VillageStatistics.village == village_name).first()
    if not v_stat:
        raise HTTPException(status_code=404, detail=f"Village '{village_name}' statistics not found")

    # Fetch applications for this village
    v_apps = db.query(Application).filter(Application.village == village_name).all()
    d_apps = db.query(Application).filter(Application.district == v_stat.district).all()

    # Monthly trend
    monthly_counts = {}
    for a in v_apps:
        m = a.application_month
        if m not in monthly_counts:
            monthly_counts[m] = {"month": m, "total": 0, "approved": 0, "rejected": 0}
        monthly_counts[m]["total"] += 1
        if a.decision == "APPROVED":
            monthly_counts[m]["approved"] += 1
        else:
            monthly_counts[m]["rejected"] += 1

    trend = sorted(
        [
            {
                "month": v["month"],
                "total": v["total"],
                "approved": v["approved"],
                "rejected": v["rejected"],
                "rejection_rate": round(v["rejected"] / v["total"], 4) if v["total"] > 0 else 0
            }
            for v in monthly_counts.values()
        ],
        key=lambda x: x["month"]
    )

    # Officer distribution
    officer_counts = {}
    for a in v_apps:
        o = a.processing_officer
        if o not in officer_counts:
            officer_counts[o] = {"officer": o, "total": 0, "rejected": 0, "avg_delay": 0, "delays": []}
        officer_counts[o]["total"] += 1
        officer_counts[o]["delays"].append(a.application_delay_days)
        if a.decision == "REJECTED":
            officer_counts[o]["rejected"] += 1

    officers = [
        {
            "officer": v["officer"],
            "total_processed": v["total"],
            "rejection_rate": round(v["rejected"] / v["total"], 4) if v["total"] > 0 else 0,
            "avg_delay_days": round(float(sum(v["delays"]) / max(1, len(v["delays"]))), 1)
        }
        for v in officer_counts.values()
    ]

    # Rejection factors breakdown
    rejection_factors = [
        {"factor": "Document Completeness < 70%", "count": sum(1 for a in v_apps if a.document_completeness < 0.70 and a.decision == "REJECTED")},
        {"factor": "Transit Distance > 25km", "count": sum(1 for a in v_apps if a.distance_to_office > 25 and a.decision == "REJECTED")},
        {"factor": "Prior Rejection History", "count": sum(1 for a in v_apps if a.previous_rejection and a.decision == "REJECTED")},
        {"factor": "Income Above Scheme Tier", "count": sum(1 for a in v_apps if a.income > 120000 and a.decision == "REJECTED")},
        {"factor": "Processing Delay > 30 Days", "count": sum(1 for a in v_apps if a.application_delay_days > 30 and a.decision == "REJECTED")}
    ]

    # Demographic breakdown
    demographics = {
        "female_count": sum(1 for a in v_apps if a.gender == "Female"),
        "male_count": sum(1 for a in v_apps if a.gender == "Male"),
        "disability_count": sum(1 for a in v_apps if a.disability_status),
        "daily_wage_count": sum(1 for a in v_apps if a.employment_status == "Daily Wage Agricultural"),
        "kutcha_housing_count": sum(1 for a in v_apps if "Kutcha" in a.housing_type)
    }

    # Two-proportion Z-test vs District Baseline
    z_test = stats_engine.two_proportion_z_test(
        count_a=v_stat.rejected_count,
        nobs_a=v_stat.total_applications,
        count_b=len([a for a in d_apps if a.decision == "REJECTED"]),
        nobs_b=len(d_apps),
        group_a_name=f"{v_stat.village} (Cluster)",
        group_b_name=f"{v_stat.district} (District Baseline)"
    )

    rec_actions = [
        f"Deploy mobile documentation and biometric verification desk to {v_stat.village}.",
        "Conduct administrative review of physical certificate collection timelines.",
        "Generate formal RTI inquiry report for transparency submission to District Collectorate."
    ] if v_stat.p_value < 0.05 else [
        "Maintain routine quarterly monitoring of application throughput.",
        "Ensure standard citizen grievance helpline awareness."
    ]

    return {
        "overview": v_stat,
        "trend_monthly": trend,
        "officer_distribution": officers,
        "rejection_factors": rejection_factors,
        "demographic_distribution": demographics,
        "statistical_test": z_test,
        "investigation_status": "HIGH_PRIORITY_AUDIT" if v_stat.p_value < 0.05 else "NORMAL_MONITORING",
        "recommended_actions": rec_actions
    }

@router.get("/chi-square", response_model=ChiSquareTestResult)
def run_chi_square_test(
    attribute: str = Query("gender", regex="^(gender|employment_status|education_level|housing_type|digital_literacy|district)$"),
    db: Session = Depends(get_db)
):
    apps = db.query(getattr(Application, attribute), Application.decision).all()
    contingency = {}
    for attr_val, dec in apps:
        k = str(attr_val)
        if k not in contingency:
            contingency[k] = {"APPROVED": 0, "REJECTED": 0}
        contingency[k][dec] = contingency[k].get(dec, 0) + 1

    return stats_engine.chi_square_test_from_contingency(contingency, attribute)
