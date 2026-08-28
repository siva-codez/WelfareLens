import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="CITIZEN") # ADMIN, ANALYST, CITIZEN
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(String, unique=True, index=True, nullable=False)
    applicant_age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False) # Female, Male, Other
    income = Column(Float, nullable=False) # Annual income in INR
    family_size = Column(Integer, nullable=False)
    employment_status = Column(String, nullable=False) # Daily Wage, Unemployed, Self-Employed, Salaried
    education_level = Column(String, nullable=False) # Illiterate, Primary, Secondary, Higher Secondary, Graduate
    disability_status = Column(Boolean, default=False)
    land_ownership = Column(Float, default=0.0) # Acres
    housing_type = Column(String, nullable=False) # Kutcha, Semi-Pucca, Pucca
    bank_account = Column(Boolean, default=True)
    aadhaar_verified = Column(Boolean, default=True)
    document_completeness = Column(Float, nullable=False) # 0.0 - 1.0
    previous_benefit = Column(Boolean, default=False)
    scheme_type = Column(String, nullable=False) # Rural Housing, Pension Scheme, Crop Subsidy, Food Security, Education Aid
    application_delay_days = Column(Integer, default=0)
    village = Column(String, index=True, nullable=False)
    district = Column(String, index=True, nullable=False)
    block = Column(String, nullable=False)
    distance_to_office = Column(Float, nullable=False) # km
    digital_literacy = Column(String, nullable=False) # None, Basic, Moderate, Advanced
    previous_rejection = Column(Boolean, default=False)
    processing_officer = Column(String, nullable=False)
    application_month = Column(String, nullable=False) # e.g. 2026-01, 2026-02
    decision = Column(String, nullable=False) # APPROVED, REJECTED
    decision_score = Column(Float, nullable=False) # Probability of rejection (0.0 to 1.0)
    risk_flag = Column(String, default="NORMAL") # NORMAL, HIGH_DISPARITY, LOW_CONFIDENCE, DATA_ANOMALY
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class VillageStatistics(Base):
    __tablename__ = "village_statistics"

    id = Column(Integer, primary_key=True, index=True)
    village = Column(String, unique=True, index=True, nullable=False)
    district = Column(String, index=True, nullable=False)
    block = Column(String, nullable=False)
    total_applications = Column(Integer, default=0)
    approved_count = Column(Integer, default=0)
    rejected_count = Column(Integer, default=0)
    rejection_rate = Column(Float, default=0.0)
    district_avg_rejection = Column(Float, default=0.0)
    diff_from_district = Column(Float, default=0.0)
    z_score = Column(Float, default=0.0)
    p_value = Column(Float, default=1.0)
    risk_level = Column(String, default="LOW") # LOW, MODERATE, HIGH CONCERN
    anomaly_flag = Column(Boolean, default=False)
    top_factor = Column(String, default="Document Completeness")
    officer_variance = Column(Float, default=0.0)
    avg_distance = Column(Float, default=0.0)
    avg_income = Column(Float, default=0.0)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, nullable=False)
    action = Column(String, nullable=False) # Viewed Application, Ran SHAP, Ran Fairness, Generated RTI, Ran Counterfactual
    target_id = Column(String, nullable=True) # e.g. WL-2026-004281, Kovilpatti North
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class AnalysisReport(Base):
    __tablename__ = "analysis_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String, unique=True, index=True, nullable=False)
    report_type = Column(String, default="RTI_EVIDENCE")
    title = Column(String, nullable=False)
    village = Column(String, nullable=True)
    district = Column(String, nullable=True)
    scheme = Column(String, nullable=True)
    p_value = Column(Float, nullable=True)
    rejection_rate = Column(Float, nullable=True)
    content_json = Column(Text, nullable=False)
    created_by = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
