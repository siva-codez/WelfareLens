from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
import datetime

# --- Auth Schemas ---
class UserLogin(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# --- Application Schemas ---
class ApplicationBase(BaseModel):
    applicant_age: int
    gender: str
    income: float
    family_size: int
    employment_status: str
    education_level: str
    disability_status: bool = False
    land_ownership: float = 0.0
    housing_type: str
    bank_account: bool = True
    aadhaar_verified: bool = True
    document_completeness: float
    previous_benefit: bool = False
    scheme_type: str
    application_delay_days: int = 0
    village: str
    district: str
    block: str
    distance_to_office: float
    digital_literacy: str
    previous_rejection: bool = False
    processing_officer: str
    application_month: str

class ApplicationOut(ApplicationBase):
    id: int
    application_id: str
    decision: str
    decision_score: float
    risk_flag: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class ApplicationListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    items: List[ApplicationOut]

# --- Prediction & Counterfactual Schemas ---
class PredictionRequest(BaseModel):
    applicant_age: int
    gender: str
    income: float
    family_size: int
    employment_status: str
    education_level: str
    disability_status: bool = False
    land_ownership: float = 0.0
    housing_type: str
    bank_account: bool = True
    aadhaar_verified: bool = True
    document_completeness: float
    previous_benefit: bool = False
    scheme_type: str
    application_delay_days: int = 0
    village: str
    district: str
    block: str
    distance_to_office: float
    digital_literacy: str
    previous_rejection: bool = False

class PredictionResponse(BaseModel):
    predicted_decision: str # APPROVED or REJECTED
    rejection_probability: float # 0.0 to 1.0
    approval_probability: float # 0.0 to 1.0
    confidence_level: str # HIGH, MODERATE, LOW_CONFIDENCE (UNCERTAIN)
    uncertainty_flag: bool
    summary_message: str

class CounterfactualRequest(BaseModel):
    application_id: Optional[str] = None
    features: PredictionRequest
    modified_features: Dict[str, Any]

class FeatureDelta(BaseModel):
    feature: str
    label: str
    original_value: Any
    simulated_value: Any
    direction: str # INCREASED, DECREASED, CHANGED
    impact: str # POSITIVE_CONTRIBUTION, NEGATIVE_CONTRIBUTION, NEUTRAL

class CounterfactualResponse(BaseModel):
    original_decision: str
    original_probability: float
    simulated_decision: str
    simulated_probability: float
    outcome_changed: bool
    confidence_status: str
    changed_features: List[FeatureDelta]
    narrative_explanation: str
    disclaimer: str

# --- Explainability Schemas ---
class SHAPContribution(BaseModel):
    feature: str
    feature_name: str
    feature_value: Any
    shap_value: float
    absolute_impact: float
    direction: str # "INCREASES_REJECTION", "INCREASES_APPROVAL"
    impact_level: str # "STRONG", "MODERATE", "MILD"
    description: str

class IndividualExplanationResponse(BaseModel):
    application_id: str
    decision: str
    decision_score: float
    base_value: float
    top_contributions: List[SHAPContribution]
    waterfall_data: List[Dict[str, Any]]
    village_context: Dict[str, Any]
    uncertainty_note: Optional[str]
    responsible_ai_disclaimer: str

class GlobalFeatureImportance(BaseModel):
    feature: str
    feature_name: str
    mean_abs_shap: float
    category: str # "DOCUMENTATION", "ECONOMIC", "GEOGRAPHIC", "DEMOGRAPHIC", "PROCESS"

class GlobalExplanationResponse(BaseModel):
    global_importances: List[GlobalFeatureImportance]
    sample_size: int
    top_rejection_driver: str
    summary_insights: List[str]

# --- Statistics & Anomaly Schemas ---
class VillageStatisticsOut(BaseModel):
    village: str
    district: str
    block: str
    total_applications: int
    approved_count: int
    rejected_count: int
    rejection_rate: float
    district_avg_rejection: float
    diff_from_district: float
    z_score: float
    p_value: float
    risk_level: str
    anomaly_flag: bool
    top_factor: str
    avg_distance: float
    avg_income: float

    class Config:
        from_attributes = True

class TwoProportionZTestResult(BaseModel):
    group_a_name: str
    group_a_rejections: int
    group_a_total: int
    group_a_rate: float
    group_b_name: str
    group_b_rejections: int
    group_b_total: int
    group_b_rate: float
    z_statistic: float
    p_value: float
    statistically_significant: bool
    confidence_interval_95: List[float]
    interpretation: str

class ChiSquareTestResult(BaseModel):
    test_name: str
    attribute: str
    chi2_statistic: float
    p_value: float
    degrees_of_freedom: int
    statistically_significant: bool
    interpretation: str
    contingency_table: Dict[str, Dict[str, int]]

class VillageDetailResponse(BaseModel):
    overview: VillageStatisticsOut
    trend_monthly: List[Dict[str, Any]]
    officer_distribution: List[Dict[str, Any]]
    rejection_factors: List[Dict[str, Any]]
    demographic_distribution: Dict[str, Any]
    statistical_test: TwoProportionZTestResult
    investigation_status: str
    recommended_actions: List[str]

# --- Fairness Schemas ---
class FairnessGroupMetric(BaseModel):
    group_name: str
    total_applications: int
    approved_count: int
    rejected_count: int
    approval_rate: float
    rejection_rate: float
    selection_rate: float
    disparate_impact_ratio: float # selection_rate_group / selection_rate_reference
    demographic_parity_diff: float # selection_rate_group - selection_rate_reference
    status: str # "FAIR", "WATCH", "POTENTIAL_CONCERN"
    note: str

class FairnessCategoryAnalysis(BaseModel):
    category_name: str
    reference_group: str
    groups: List[FairnessGroupMetric]
    overall_category_status: str
    max_disparity: float
    disclaimer: str

class FairnessDashboardResponse(BaseModel):
    categories: List[FairnessCategoryAnalysis]
    summary: Dict[str, Any]

# --- RTI Generator Schemas ---
class RTIGenerateRequest(BaseModel):
    village: str
    district: str
    scheme_type: str
    time_period: str # e.g. "Last 12 Months (2025-2026)"
    applicant_concern: str # "Unusually High Village Rejection Disparity", "Document Processing Anomaly", "Individual Rejection Review"
    applicant_name_optional: Optional[str] = "Concerned Citizen / Civic Auditor"
    application_id_optional: Optional[str] = None
    custom_questions: Optional[List[str]] = None

class RTIQuestion(BaseModel):
    number: int
    question: str
    legal_basis: str
    statutory_context: str

class RTIGenerateResponse(BaseModel):
    report_id: str
    title: str
    date_generated: str
    target_public_authority: str
    jurisdiction: str
    applicant_details: Dict[str, Any]
    statistical_findings: Dict[str, Any]
    formal_rti_text: str
    suggested_questions: List[RTIQuestion]
    legal_declaration: str
    pdf_download_url: str

# --- Model Performance Schemas ---
class ModelMetricItem(BaseModel):
    model_name: str
    model_type: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    is_primary: bool

class ConfusionMatrixData(BaseModel):
    true_positive: int
    false_positive: int
    true_negative: int
    false_negative: int

class ROCCurvePoint(BaseModel):
    fpr: float
    tpr: float
    threshold: float

class ModelPerformanceResponse(BaseModel):
    models: List[ModelMetricItem]
    primary_model_name: str
    confusion_matrix: ConfusionMatrixData
    roc_curve: List[ROCCurvePoint]
    feature_importances: List[Dict[str, Any]]
    dataset_summary: Dict[str, Any]
    responsible_ai_note: str

# --- Audit & Data Quality ---
class AuditLogCreate(BaseModel):
    action: str
    target_id: Optional[str] = None
    details: Optional[str] = None

class AuditLogOut(BaseModel):
    id: int
    user_email: str
    action: str
    target_id: Optional[str]
    details: Optional[str]
    timestamp: datetime.datetime

    class Config:
        from_attributes = True

class ColumnQualityMetric(BaseModel):
    column_name: str
    data_type: str
    missing_count: int
    missing_percentage: float
    unique_count: int
    anomaly_count: int
    status: str # "HEALTHY", "WARNING", "ANOMALY"

class DataQualityResponse(BaseModel):
    total_records: int
    total_columns: int
    overall_health_score: float
    missing_value_rate: float
    duplicate_record_count: int
    columns: List[ColumnQualityMetric]
    class_imbalance: Dict[str, Any]
    outlier_summary: List[Dict[str, Any]]
    checked_at: str
