export type Role = 'ADMIN' | 'ANALYST' | 'CITIZEN';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
}

export interface Application {
  id: number;
  application_id: string;
  applicant_age: number;
  gender: string;
  income: number;
  family_size: number;
  employment_status: string;
  education_level: string;
  disability_status: boolean;
  land_ownership: number;
  housing_type: string;
  bank_account: boolean;
  aadhaar_verified: boolean;
  document_completeness: number;
  previous_benefit: boolean;
  scheme_type: string;
  application_delay_days: number;
  village: string;
  district: string;
  block: string;
  distance_to_office: number;
  digital_literacy: string;
  previous_rejection: boolean;
  processing_officer: string;
  application_month: string;
  decision: 'APPROVED' | 'REJECTED';
  decision_score: number;
  risk_flag: 'NORMAL' | 'HIGH_DISPARITY' | 'LOW_CONFIDENCE' | 'DATA_ANOMALY';
  created_at?: string;
}

export interface SHAPContribution {
  feature: string;
  feature_name: string;
  feature_value: any;
  shap_value: number;
  absolute_impact: number;
  direction: 'INCREASES_REJECTION' | 'INCREASES_APPROVAL';
  impact_level: 'STRONG' | 'MODERATE' | 'MILD';
  description: string;
}

export interface WaterfallItem {
  name: string;
  value: number;
  step: number;
  direction?: 'INCREASES_REJECTION' | 'INCREASES_APPROVAL';
  is_total?: boolean;
}

export interface IndividualExplanation {
  application_id: string;
  decision: 'APPROVED' | 'REJECTED';
  decision_score: number;
  base_value: number;
  top_contributions: SHAPContribution[];
  waterfall_data: WaterfallItem[];
  village_context: {
    village: string;
    district: string;
    distance_to_office: number;
  };
  uncertainty_note?: string | null;
  responsible_ai_disclaimer: string;
}

export interface GlobalFeatureImportance {
  feature: string;
  feature_name: string;
  mean_abs_shap: number;
  category: string;
}

export interface VillageStatistic {
  id: number;
  village: string;
  district: string;
  block: string;
  total_applications: number;
  approved_count: number;
  rejected_count: number;
  rejection_rate: number;
  district_avg_rejection: number;
  diff_from_district: number;
  z_score: number;
  p_value: number;
  risk_level: 'LOW' | 'MODERATE' | 'HIGH CONCERN';
  anomaly_flag: boolean;
  top_factor: string;
  avg_distance: number;
  avg_income: number;
}

export interface TwoProportionZTest {
  group_a_name: string;
  group_a_rejections: number;
  group_a_total: number;
  group_a_rate: number;
  group_b_name: string;
  group_b_rejections: number;
  group_b_total: number;
  group_b_rate: number;
  z_statistic: number;
  p_value: number;
  statistically_significant: boolean;
  confidence_interval_95: [number, number];
  interpretation: string;
}

export interface ChiSquareTest {
  test_name: string;
  attribute: string;
  chi2_statistic: number;
  p_value: number;
  degrees_of_freedom: number;
  statistically_significant: boolean;
  interpretation: string;
  contingency_table: Record<string, { APPROVED: number; REJECTED: number }>;
}

export interface FairnessGroup {
  group_name: string;
  total_applications: number;
  approved_count: number;
  rejected_count: number;
  approval_rate: number;
  rejection_rate: number;
  selection_rate: number;
  disparate_impact_ratio: number;
  demographic_parity_diff: number;
  status: 'FAIR' | 'WATCH' | 'POTENTIAL_CONCERN';
  note: string;
}

export interface FairnessCategory {
  category_name: string;
  reference_group: string;
  groups: FairnessGroup[];
  overall_category_status: 'FAIR' | 'WATCH' | 'POTENTIAL_CONCERN';
  max_disparity: number;
  disclaimer: string;
}

export interface FeatureDelta {
  feature: string;
  label: string;
  original_value: any;
  simulated_value: any;
  direction: 'INCREASED' | 'DECREASED' | 'CHANGED';
  impact: 'POSITIVE_CONTRIBUTION' | 'NEGATIVE_CONTRIBUTION';
}

export interface CounterfactualResult {
  original_decision: 'APPROVED' | 'REJECTED';
  original_probability: number;
  simulated_decision: 'APPROVED' | 'REJECTED';
  simulated_probability: number;
  outcome_changed: boolean;
  confidence_status: string;
  changed_features: FeatureDelta[];
  narrative_explanation: string;
  disclaimer: string;
}

export interface RTIQuestion {
  number: number;
  question: string;
  legal_basis: string;
  statutory_context: string;
}

export interface RTIReport {
  report_id: string;
  title: string;
  date_generated: string;
  target_public_authority: string;
  jurisdiction: string;
  applicant_details: {
    name: string;
    application_id?: string;
    concern: string;
  };
  statistical_findings: {
    village: string;
    district: string;
    village_applications: number;
    village_approved: number;
    village_rejected: number;
    village_rejection_rate: number;
    district_applications: number;
    district_approved: number;
    district_rejected: number;
    district_avg_rejection: number;
    difference: number;
    z_statistic: number;
    p_value: number;
  };
  formal_rti_text: string;
  suggested_questions: RTIQuestion[];
  legal_declaration: string;
  pdf_download_url: string;
}

export interface ModelMetric {
  model_name: string;
  model_type: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  is_primary: boolean;
}

export interface ModelPerformanceData {
  models: ModelMetric[];
  primary_model_name: string;
  confusion_matrix: {
    true_positive: number;
    false_positive: number;
    true_negative: number;
    false_negative: number;
  };
  roc_curve: Array<{ fpr: number; tpr: number; threshold: number }>;
  feature_importances: Array<{ feature: string; importance: number }>;
  dataset_summary: {
    total_records: number;
    train_records: number;
    test_records: number;
    rejection_rate: number;
    approval_rate: number;
  };
  responsible_ai_note: string;
}

export interface AuditLog {
  id: number;
  user_email: string;
  action: string;
  target_id?: string;
  details?: string;
  timestamp: string;
}
