from fastapi import APIRouter
import datetime

router = APIRouter(tags=["Health"])

@router.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "WelfareLens Decision Intelligence API",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }
