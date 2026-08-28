import os
import sys
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Ensure backend path is in sys.path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from backend.app.database import engine, Base
from backend.app.routes import (
    auth, dashboard, applications, predict, explain,
    statistics, fairness, counterfactual, rti,
    model_performance, audit, data_quality, officers, health
)
from backend.app.explainability.shap_service import shap_service

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="WelfareLens API",
    description="AI-powered Welfare Decision Intelligence & Explainability Platform. "
                "Investigating 'The Rejection Nobody Can Explain' with ML, SHAP, Statistical Audits, and RTI Evidence.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(applications.router)
app.include_router(predict.router)
app.include_router(explain.router)
app.include_router(statistics.router)
app.include_router(fairness.router)
app.include_router(counterfactual.router)
app.include_router(rti.router)
app.include_router(model_performance.router)
app.include_router(audit.router)
app.include_router(data_quality.router)
app.include_router(officers.router)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Safe error response avoiding raw stack traces in production
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal server error occurred while processing the decision intelligence request.",
            "error_type": exc.__class__.__name__
        }
    )

@app.on_event("startup")
def on_startup():
    print("Initializing WelfareLens Decision Intelligence System...")
    shap_service._load_artifacts()
    print("WelfareLens Backend ready to serve on /docs")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
