from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from backend.app.database import get_db
from backend.app.models.welfare import Application, AuditLog
from backend.app.schemas.welfare import ApplicationListResponse, ApplicationOut

router = APIRouter(prefix="/api/applications", tags=["Applications"])

@router.get("", response_model=ApplicationListResponse)
def list_applications(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    search: Optional[str] = None,
    village: Optional[str] = None,
    district: Optional[str] = None,
    decision: Optional[str] = None,
    scheme_type: Optional[str] = None,
    risk_flag: Optional[str] = None,
    sort_by: str = Query("id", regex="^(id|application_id|income|decision_score|application_delay_days|created_at)$"),
    order: str = Query("desc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    query = db.query(Application)

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            (Application.application_id.ilike(search_pattern)) |
            (Application.village.ilike(search_pattern)) |
            (Application.district.ilike(search_pattern)) |
            (Application.scheme_type.ilike(search_pattern))
        )

    if village:
        query = query.filter(Application.village == village)
    if district:
        query = query.filter(Application.district == district)
    if decision:
        query = query.filter(Application.decision == decision.upper())
    if scheme_type:
        query = query.filter(Application.scheme_type == scheme_type)
    if risk_flag:
        query = query.filter(Application.risk_flag == risk_flag)

    # Sort
    col = getattr(Application, sort_by)
    if order == "desc":
        query = query.order_by(col.desc())
    else:
        query = query.order_by(col.asc())

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": items
    }

@router.get("/{application_id}", response_model=ApplicationOut)
def get_application_by_id(application_id: str, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.application_id == application_id).first()
    if not app:
        # Also try matching by integer id
        if application_id.isdigit():
            app = db.query(Application).filter(Application.id == int(application_id)).first()
        
        if not app:
            raise HTTPException(status_code=404, detail=f"Application {application_id} not found")

    # Record lightweight audit entry
    try:
        audit = AuditLog(
            user_email="auditor@welfarelens.demo",
            action="Viewed Application",
            target_id=app.application_id,
            details=f"Inspected application records for village {app.village}, scheme {app.scheme_type}"
        )
        db.add(audit)
        db.commit()
    except Exception:
        pass

    return app
