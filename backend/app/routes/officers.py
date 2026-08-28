from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.database import get_db
from backend.app.models.welfare import Application

router = APIRouter(prefix="/api/officers", tags=["Officer & Process Audit"])

@router.get("")
def get_officer_process_audit(db: Session = Depends(get_db)):
    results = db.query(
        Application.processing_officer,
        Application.decision,
        func.count(Application.id).label("count"),
        func.avg(Application.application_delay_days).label("avg_delay")
    ).group_by(Application.processing_officer, Application.decision).all()

    officer_map = {}
    for officer, decision, count, avg_delay in results:
        if officer not in officer_map:
            officer_map[officer] = {
                "officer_name": officer,
                "total_processed": 0,
                "approved_count": 0,
                "rejected_count": 0,
                "delays": []
            }
        officer_map[officer]["total_processed"] += count
        if avg_delay is not None:
            officer_map[officer]["delays"].append(float(avg_delay))
        if decision == "APPROVED":
            officer_map[officer]["approved_count"] += count
        elif decision == "REJECTED":
            officer_map[officer]["rejected_count"] += count

    total_apps_all = sum(o["total_processed"] for o in officer_map.values())
    total_rej_all = sum(o["rejected_count"] for o in officer_map.values())
    baseline_rate = total_rej_all / max(1, total_apps_all)

    officers_list = []
    for officer, data in officer_map.items():
        tot = data["total_processed"]
        rej = data["rejected_count"]
        rate = rej / max(1, tot)
        diff = rate - baseline_rate
        avg_delay = (sum(data["delays"]) / max(1, len(data["delays"]))) if data["delays"] else 0.0

        if diff > 0.10:
            status = "PATTERN_REQUIRES_REVIEW"
            status_note = "Elevated rejection variance observed compared to departmental baseline. Recommend procedural workload and intake quality review."
        elif diff < -0.10:
            status = "HIGH_SANCTION_RATE"
            status_note = "Higher than average sanction rate."
        else:
            status = "NORMAL_VARIANCE"
            status_note = "Processing metrics fall within expected departmental tolerances."

        officers_list.append({
            "officer_name": officer,
            "total_processed": tot,
            "approved_count": data["approved_count"],
            "rejected_count": rej,
            "rejection_rate": round(rate, 4),
            "department_baseline": round(baseline_rate, 4),
            "difference_from_baseline": round(diff, 4),
            "avg_processing_delay_days": round(avg_delay, 1),
            "review_status": status,
            "review_note": status_note
        })

    return {
        "officers": officers_list,
        "department_baseline_rejection": round(baseline_rate, 4),
        "guidance_note": "Officer process analytics highlight operational queue dynamics and intake documentation quality. Variations indicate procedural bottlenecks rather than individual officer bias."
    }
