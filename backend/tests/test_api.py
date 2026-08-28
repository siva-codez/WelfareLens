import pytest
from fastapi.testclient import TestClient
import os
import sys

test_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(test_dir)
ws_dir = os.path.dirname(backend_dir)
for p in [ws_dir, backend_dir]:
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.app.main import app
except ImportError:
    from app.main import app


client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_auth_login():
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@welfarelens.demo", "password": "admin123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "admin@welfarelens.demo"

def test_dashboard_summary():
    response = client.get("/api/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total_applications"] >= 20000
    assert "approved" in data
    assert "rejected" in data
    assert "overall_rejection_rate" in data

def test_dashboard_trends():
    response = client.get("/api/dashboard/trends")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "month" in data[0]
    assert "approved" in data[0]
    assert "rejected" in data[0]

def test_officers_audit():
    response = client.get("/api/officers")
    assert response.status_code == 200
    data = response.json()
    assert "officers" in data
    assert len(data["officers"]) > 0


def test_applications_list():
    response = client.get("/api/applications?page=1&page_size=10")
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) == 10
    assert data["total"] >= 20000

def test_flagship_application_detail():
    response = client.get("/api/applications/WL-2026-004281")
    assert response.status_code == 200
    data = response.json()
    assert data["application_id"] == "WL-2026-004281"
    assert data["village"] == "Kovilpatti North"
    assert data["decision"] == "REJECTED"

def test_shap_explanation():
    response = client.get("/api/explain/WL-2026-004281")
    assert response.status_code == 200
    data = response.json()
    assert data["application_id"] == "WL-2026-004281"
    assert "waterfall_data" in data
    assert len(data["top_contributions"]) > 0

def test_counterfactual_why_simulator():
    payload = {
        "application_id": "WL-2026-004281",
        "features": {
            "applicant_age": 44,
            "gender": "Female",
            "income": 142000,
            "family_size": 4,
            "employment_status": "Daily Wage Agricultural",
            "education_level": "Primary School",
            "disability_status": False,
            "land_ownership": 0.5,
            "housing_type": "Kutcha (Thatch/Mud)",
            "bank_account": True,
            "aadhaar_verified": True,
            "document_completeness": 0.62,
            "previous_benefit": False,
            "scheme_type": "Rural Housing Support Scheme",
            "application_delay_days": 28,
            "village": "Kovilpatti North",
            "district": "Thoothukudi",
            "block": "Kovilpatti Block",
            "distance_to_office": 34.5,
            "digital_literacy": "Basic",
            "previous_rejection": True
        },
        "modified_features": {
            "document_completeness": 0.95,
            "application_delay_days": 5,
            "previous_rejection": False
        }
    }
    response = client.post("/api/counterfactual", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["simulated_probability"] < data["original_probability"]
    assert "narrative_explanation" in data

def test_village_statistics():
    response = client.get("/api/statistics/villages")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 10
    kovilpatti = next((v for v in data if v["village"] == "Kovilpatti North"), None)
    assert kovilpatti is not None
    assert kovilpatti["rejection_rate"] > 0.60

def test_fairness_dashboard():
    response = client.get("/api/fairness")
    assert response.status_code == 200
    data = response.json()
    assert "categories" in data
    assert len(data["categories"]) >= 3

def test_model_metrics():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert len(data["models"]) == 4
    assert "confusion_matrix" in data
    assert "roc_curve" in data

def test_rti_pdf_generation():
    payload = {
        "village": "Kovilpatti North",
        "district": "Thoothukudi",
        "scheme_type": "Rural Housing Support Scheme",
        "time_period": "Last 12 Months",
        "applicant_concern": "Elevated Rejection"
    }
    response = client.post("/api/rti/pdf", json=payload)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert len(response.content) > 1000
