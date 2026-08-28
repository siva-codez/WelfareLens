import numpy as np
import scipy.stats as stats
from typing import Dict, Any, List, Tuple
from sqlalchemy.orm import Session
from backend.app.models.welfare import Application, VillageStatistics

class StatisticalAuditEngine:
    @staticmethod
    def two_proportion_z_test(
        count_a: int, nobs_a: int, count_b: int, nobs_b: int, 
        group_a_name: str = "Target Group", group_b_name: str = "Baseline Group"
    ) -> Dict[str, Any]:
        """
        Performs a two-proportion Z-test to evaluate whether rejection rates
        between two groups (e.g. Village vs District Baseline) differ with statistical significance.
        """
        if nobs_a == 0 or nobs_b == 0:
            return {
                "group_a_name": group_a_name, "group_a_rejections": count_a, "group_a_total": nobs_a, "group_a_rate": 0.0,
                "group_b_name": group_b_name, "group_b_rejections": count_b, "group_b_total": nobs_b, "group_b_rate": 0.0,
                "z_statistic": 0.0, "p_value": 1.0, "statistically_significant": False,
                "confidence_interval_95": [0.0, 0.0],
                "interpretation": "Insufficient sample size to compute statistical significance."
            }

        p1 = count_a / nobs_a
        p2 = count_b / nobs_b
        p_pool = (count_a + count_b) / (nobs_a + nobs_b)
        
        # Standard error under null hypothesis
        se_null = np.sqrt(p_pool * (1 - p_pool) * (1 / nobs_a + 1 / nobs_b))
        
        if se_null == 0:
            z_stat = 0.0
            p_val = 1.0
        else:
            z_stat = (p1 - p2) / se_null
            p_val = 2 * (1 - stats.norm.cdf(abs(z_stat)))

        # 95% Confidence Interval for difference (p1 - p2)
        se_diff = np.sqrt((p1 * (1 - p1) / nobs_a) + (p2 * (1 - p2) / nobs_b))
        ci_lower = (p1 - p2) - 1.96 * se_diff
        ci_upper = (p1 - p2) + 1.96 * se_diff

        is_sig = bool(p_val < 0.05)
        diff_pct = (p1 - p2) * 100

        if is_sig and p1 > p2:
            interpretation = (
                f"Statistically significant elevation in rejection ({diff_pct:+.1f}% vs baseline, "
                f"z = {z_stat:.2f}, p = {p_val:.4f}). Observed variation is highly unlikely to arise by random chance."
            )
        elif is_sig and p1 < p2:
            interpretation = (
                f"Statistically significant lower rejection rate ({diff_pct:+.1f}% vs baseline, "
                f"z = {z_stat:.2f}, p = {p_val:.4f})."
            )
        else:
            interpretation = (
                f"No statistically significant difference detected ({diff_pct:+.1f}% vs baseline, "
                f"z = {z_stat:.2f}, p = {p_val:.4f} >= 0.05). Null hypothesis cannot be rejected."
            )

        return {
            "group_a_name": group_a_name,
            "group_a_rejections": count_a,
            "group_a_total": nobs_a,
            "group_a_rate": round(p1, 4),
            "group_b_name": group_b_name,
            "group_b_rejections": count_b,
            "group_b_total": nobs_b,
            "group_b_rate": round(p2, 4),
            "z_statistic": round(float(z_stat), 4),
            "p_value": round(float(p_val), 5),
            "statistically_significant": is_sig,
            "confidence_interval_95": [round(float(ci_lower), 4), round(float(ci_upper), 4)],
            "interpretation": interpretation
        }

    @staticmethod
    def chi_square_test_from_contingency(contingency_dict: Dict[str, Dict[str, int]], attribute_name: str) -> Dict[str, Any]:
        """
        Performs Pearson's Chi-Square Test of Independence on categorical distributions.
        """
        categories = list(contingency_dict.keys())
        matrix = []
        for cat in categories:
            approved = contingency_dict[cat].get("APPROVED", 0)
            rejected = contingency_dict[cat].get("REJECTED", 0)
            matrix.append([approved, rejected])

        obs = np.array(matrix)
        if obs.shape[0] < 2 or obs.sum() == 0:
            return {
                "test_name": "Pearson Chi-Square Independence Test",
                "attribute": attribute_name,
                "chi2_statistic": 0.0,
                "p_value": 1.0,
                "degrees_of_freedom": 0,
                "statistically_significant": False,
                "interpretation": "Insufficient categories to compute Chi-Square test.",
                "contingency_table": contingency_dict
            }

        chi2, p_val, dof, expected = stats.chi2_contingency(obs)
        is_sig = bool(p_val < 0.05)

        interpretation = (
            f"Chi-square test shows a statistically significant association between '{attribute_name}' "
            f"and application outcomes (χ² = {chi2:.2f}, df = {dof}, p = {p_val:.4e} < 0.05). "
            f"Outcomes are not uniformly distributed across categories."
            if is_sig else
            f"No statistically significant association between '{attribute_name}' and outcomes "
            f"(χ² = {chi2:.2f}, df = {dof}, p = {p_val:.4f} >= 0.05)."
        )

        return {
            "test_name": "Pearson Chi-Square Independence Test",
            "attribute": attribute_name,
            "chi2_statistic": round(float(chi2), 4),
            "p_value": round(float(p_val), 6),
            "degrees_of_freedom": int(dof),
            "statistically_significant": is_sig,
            "interpretation": interpretation,
            "contingency_table": contingency_dict
        }

    @staticmethod
    def audit_village_anomalies(db: Session) -> List[Dict[str, Any]]:
        """
        Scans all villages against their respective district baseline rejection rates.
        Calculates difference, Z-scores, P-values, and risk tiers.
        """
        # Load all applications
        villages = db.query(VillageStatistics).all()
        results = []
        for v in villages:
            results.append({
                "village": v.village,
                "district": v.district,
                "block": v.block,
                "total_applications": v.total_applications,
                "approved_count": v.approved_count,
                "rejected_count": v.rejected_count,
                "rejection_rate": v.rejection_rate,
                "district_avg_rejection": v.district_avg_rejection,
                "diff_from_district": v.diff_from_district,
                "z_score": v.z_score,
                "p_value": v.p_value,
                "risk_level": v.risk_level,
                "anomaly_flag": v.anomaly_flag,
                "top_factor": v.top_factor,
                "avg_distance": v.avg_distance,
                "avg_income": v.avg_income
            })
        return results

stats_engine = StatisticalAuditEngine()
