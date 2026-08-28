from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from backend.app.database import get_db
from backend.app.models.welfare import AuditLog
from backend.app.schemas.welfare import AuditLogOut, AuditLogCreate

router = APIRouter(prefix="/api/audit", tags=["Audit Trail"])

@router.get("", response_model=List[AuditLogOut])
def get_audit_trail(
    limit: int = Query(50, ge=1, le=200),
    action: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog)
    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action}%"))
    return query.order_by(AuditLog.timestamp.desc()).limit(limit).all()

@router.post("", response_model=AuditLogOut)
def record_audit_action(req: AuditLogCreate, db: Session = Depends(get_db)):
    log = AuditLog(
        user_email="auditor@welfarelens.demo",
        action=req.action,
        target_id=req.target_id,
        details=req.details
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
